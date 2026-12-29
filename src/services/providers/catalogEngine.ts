import type { BookRecord, SearchFilters } from '../../types';
import { CURATED_BOOKS } from '../../data/catalogSeed';
import { searchOpenLibrary } from './openLibraryAdapter';
import { searchGoogleBooks } from './googleBooksAdapter';

const cache = new Map<string, { expiresAt: number; data: BookRecord[] }>();
const CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes

function deduplicateBooks(books: BookRecord[]): BookRecord[] {
  const seen = new Set<string>();
  const result: BookRecord[] = [];
  for (const book of books) {
    const isbnKey = book.isbn13 || book.isbn10;
    const titleKey = `${book.title.toLowerCase().trim()}::${(book.authors[0] || '').toLowerCase().trim()}`;
    const key = isbnKey ? `isbn:${isbnKey}` : `title:${titleKey}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(book);
    }
  }
  return result;
}

export async function unifiedSearch(
  filters: SearchFilters,
  signal?: AbortSignal
): Promise<{ books: BookRecord[]; sourcesQueried: string[]; errors: string[] }> {
  const q = filters.query.trim();
  const cacheKey = JSON.stringify(filters);
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { books: cached.data, sourcesQueried: ['cache'], errors: [] };
  }

  const sourcesQueried: string[] = [];
  const errors: string[] = [];
  let combined: BookRecord[] = [...CURATED_BOOKS];

  if (q.length > 0) {
    const lowerQ = q.toLowerCase();
    combined = CURATED_BOOKS.filter(
      (b) =>
        b.title.toLowerCase().includes(lowerQ) ||
        b.authors.some((a) => a.toLowerCase().includes(lowerQ)) ||
        b.subjects.some((s) => s.toLowerCase().includes(lowerQ)) ||
        (b.isbn13 && b.isbn13.includes(q)) ||
        (b.isbn10 && b.isbn10.includes(q))
    );

    const providerTasks: Promise<void>[] = [];

    if (!filters.provider || filters.provider === 'all' || filters.provider === 'openlibrary') {
      sourcesQueried.push('openlibrary');
      providerTasks.push(
        searchOpenLibrary(q, 14, signal)
          .then((res) => {
            combined.push(...res);
          })
          .catch((err) => {
            errors.push(`Open Library: ${err instanceof Error ? err.message : 'unavailable'}`);
          })
      );
    }

    if (!filters.provider || filters.provider === 'all' || filters.provider === 'googlebooks') {
      sourcesQueried.push('googlebooks');
      providerTasks.push(
        searchGoogleBooks(q, 10, signal)
          .then((res) => {
            combined.push(...res);
          })
          .catch((err) => {
            errors.push(`Google Books: ${err instanceof Error ? err.message : 'unavailable'}`);
          })
      );
    }

    await Promise.allSettled(providerTasks);
  }

  let results = deduplicateBooks(combined);

  if (filters.subject) {
    const s = filters.subject.toLowerCase();
    results = results.filter(
      (b) =>
        b.subjects.some((sub) => sub.toLowerCase().includes(s)) ||
        b.genres.some((g) => g.toLowerCase().includes(s))
    );
  }

  if (filters.availability === 'free') {
    results = results.filter(
      (b) => b.availability === 'full_text' || b.availability === 'audiobook_free'
    );
  } else if (filters.availability === 'audiobook') {
    results = results.filter((b) => b.audiobookAvailable);
  } else if (filters.availability === 'ebook') {
    results = results.filter((b) => b.ebookAvailable);
  }

  if (filters.provider && filters.provider !== 'all') {
    results = results.filter((b) => b.sourceProvider === filters.provider);
  }

  switch (filters.sortBy) {
    case 'newest':
      results.sort((a, b) => (b.publicationYear || 0) - (a.publicationYear || 0));
      break;
    case 'oldest':
      results.sort((a, b) => (a.publicationYear || 9999) - (b.publicationYear || 9999));
      break;
    case 'popularity':
      results.sort((a, b) => (b.ratingsCount || 0) - (a.ratingsCount || 0));
      break;
    default:
      break;
  }

  cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: results });
  return { books: results, sourcesQueried, errors };
}

export function findBookById(id: string): BookRecord | undefined {
  return CURATED_BOOKS.find((b) => b.id === id || b.workId === id);
}
