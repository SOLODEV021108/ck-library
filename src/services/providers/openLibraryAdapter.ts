import type { BookRecord } from '../../types';

interface OpenLibraryDoc {
  key: string;
  title: string;
  subtitle?: string;
  author_name?: string[];
  author_key?: string[];
  first_publish_year?: number;
  edition_count?: number;
  cover_i?: number;
  isbn?: string[];
  publisher?: string[];
  language?: string[];
  subject?: string[];
  number_of_pages_median?: number;
  ratings_average?: number;
  ratings_count?: number;
  has_fulltext?: boolean;
  public_scan_b?: boolean;
}

export async function searchOpenLibrary(
  query: string,
  limit = 16,
  signal?: AbortSignal
): Promise<BookRecord[]> {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(
    query
  )}&limit=${limit}&fields=key,title,subtitle,author_name,author_key,first_publish_year,edition_count,cover_i,isbn,publisher,language,subject,number_of_pages_median,ratings_average,ratings_count,has_fulltext,public_scan_b`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Open Library HTTP ${response.status}`);
  }
  const data = await response.json();
  const docs: OpenLibraryDoc[] = Array.isArray(data?.docs) ? data.docs : [];

  return docs.map((doc) => {
    const workId = doc.key.replace('/works/', '');
    const isbn13 = doc.isbn?.find((i) => i.length === 13);
    const isbn10 = doc.isbn?.find((i) => i.length === 10);
    const coverUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
      : isbn13
        ? `https://covers.openlibrary.org/b/isbn/${isbn13}-L.jpg`
        : undefined;

    const subjects = (doc.subject || []).slice(0, 5);
    const isFree = Boolean(doc.public_scan_b && doc.has_fulltext);

    return {
      id: `ol-${workId}`,
      workId,
      title: doc.title || 'Untitled Work',
      subtitle: doc.subtitle,
      authors: doc.author_name && doc.author_name.length > 0 ? doc.author_name : ['Unknown Author'],
      authorIds: doc.author_key,
      isbn10,
      isbn13,
      publisher: doc.publisher?.[0],
      publicationYear: doc.first_publish_year,
      editionCount: doc.edition_count,
      language: doc.language?.[0]?.toUpperCase() || 'EN',
      subjects,
      genres: subjects.slice(0, 3),
      description: `Catalogued via Open Library (${doc.edition_count || 1} known editions). Explore full edition metadata, related subjects, and borrowing options.`,
      coverUrl,
      pageCount: doc.number_of_pages_median,
      rating: doc.ratings_average ? Number(doc.ratings_average.toFixed(1)) : undefined,
      ratingsCount: doc.ratings_count,
      sourceProvider: 'openlibrary',
      externalUrl: `https://openlibrary.org${doc.key}`,
      ebookAvailable: Boolean(doc.has_fulltext),
      audiobookAvailable: false,
      availability: isFree ? 'full_text' : doc.has_fulltext ? 'borrow' : 'metadata_only',
      indexedAt: new Date().toISOString(),
    };
  });
}
