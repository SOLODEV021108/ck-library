import type { BookRecord } from '../../types';

interface GoogleVolumeItem {
  id: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    categories?: string[];
    language?: string;
    averageRating?: number;
    ratingsCount?: number;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    industryIdentifiers?: Array<{ type: string; identifier: string }>;
    infoLink?: string;
    previewLink?: string;
  };
  accessInfo?: {
    epub?: { isAvailable?: boolean };
    pdf?: { isAvailable?: boolean };
    viewability?: string;
  };
}

export async function searchGoogleBooks(
  query: string,
  maxResults = 12,
  signal?: AbortSignal
): Promise<BookRecord[]> {
  const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY as string | undefined;
  const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : '';
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    query
  )}&maxResults=${maxResults}${keyParam}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Google Books HTTP ${response.status}`);
  }
  const data = await response.json();
  const items: GoogleVolumeItem[] = Array.isArray(data?.items) ? data.items : [];

  return items.map((item) => {
    const info = item.volumeInfo || {};
    const isbn13 = info.industryIdentifiers?.find((i) => i.type === 'ISBN_13')?.identifier;
    const isbn10 = info.industryIdentifiers?.find((i) => i.type === 'ISBN_10')?.identifier;
    const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail;
    const coverUrl = rawThumb ? rawThumb.replace('http://', 'https://') : undefined;
    const yearMatch = info.publishedDate?.match(/^(\d{4})/);
    const publicationYear = yearMatch ? Number(yearMatch[1]) : undefined;
    const canPreview = item.accessInfo?.viewability !== 'NO_PAGES';

    return {
      id: `gb-${item.id}`,
      workId: item.id,
      title: info.title || 'Untitled Volume',
      subtitle: info.subtitle,
      authors: info.authors && info.authors.length > 0 ? info.authors : ['Unknown Author'],
      isbn10,
      isbn13,
      publisher: info.publisher,
      publicationDate: info.publishedDate,
      publicationYear,
      language: info.language?.toUpperCase() || 'EN',
      subjects: info.categories || [],
      genres: (info.categories || []).slice(0, 3),
      description: info.description || 'Catalogued via Google Books API.',
      coverUrl,
      pageCount: info.pageCount,
      rating: info.averageRating,
      ratingsCount: info.ratingsCount,
      sourceProvider: 'googlebooks',
      externalUrl: info.infoLink || info.previewLink,
      readUrl: info.previewLink,
      ebookAvailable: Boolean(item.accessInfo?.epub?.isAvailable || item.accessInfo?.pdf?.isAvailable),
      audiobookAvailable: false,
      availability: canPreview ? 'preview' : 'metadata_only',
      indexedAt: new Date().toISOString(),
    };
  });
}
