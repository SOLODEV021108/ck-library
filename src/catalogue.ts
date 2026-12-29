export type Book = {
  key: string
  title: string
  subtitle?: string
  authors: string[]
  cover?: string
  year?: number
  editionCount?: number
  subjects: string[]
  provider: 'Open Library' | 'Google Books'
  sourceUrl: string
  description?: string
  isbn?: string
}

type OLDoc = {
  key: string; title?: string; subtitle?: string; author_name?: string[]
  cover_i?: number; first_publish_year?: number; edition_count?: number
  subject?: string[]; isbn?: string[]; first_sentence?: string | string[]
}

const cache = new Map<string, { at: number; books: Book[] }>()

export async function searchBooks(query: string, signal?: AbortSignal): Promise<Book[]> {
  const q = query.trim() || 'fiction'
  const key = q.toLowerCase()
  const cached = cache.get(key)
  if (cached && Date.now() - cached.at < 5 * 60_000) return cached.books
  const url = new URL('https://openlibrary.org/search.json')
  url.searchParams.set('q', q)
  url.searchParams.set('limit', '24')
  url.searchParams.set('fields', 'key,title,subtitle,author_name,cover_i,first_publish_year,edition_count,subject,isbn,first_sentence')
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Open Library returned ${response.status}. Try again in a moment.`)
  const data: { docs?: OLDoc[] } = await response.json()
  const books = (data.docs ?? []).map((doc): Book => ({
    key: doc.key,
    title: doc.title ?? 'Untitled',
    subtitle: doc.subtitle,
    authors: doc.author_name ?? ['Unknown author'],
    cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : undefined,
    year: doc.first_publish_year,
    editionCount: doc.edition_count,
    subjects: (doc.subject ?? []).slice(0, 5),
    provider: 'Open Library',
    sourceUrl: `https://openlibrary.org${doc.key}`,
    description: Array.isArray(doc.first_sentence) ? doc.first_sentence[0] : doc.first_sentence,
    isbn: doc.isbn?.[0],
  }))
  cache.set(key, { at: Date.now(), books })
  return books
}

export async function getBook(key: string, signal?: AbortSignal): Promise<Book | undefined> {
  if (!key.startsWith('/')) {
    const response = await fetch(`https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(key)}`, { signal })
    if (!response.ok) return undefined
    const item = await response.json()
    const info = item.volumeInfo ?? {}
    return { key, title: info.title ?? 'Untitled', subtitle: info.subtitle, authors: info.authors ?? ['Unknown author'], cover: info.imageLinks?.thumbnail?.replace('http:', 'https:'), year: Number.parseInt(info.publishedDate ?? '', 10) || undefined, subjects: info.categories ?? [], provider: 'Google Books', sourceUrl: info.infoLink ?? `https://books.google.com/books?id=${key}`, description: info.description, isbn: info.industryIdentifiers?.[0]?.identifier }
  }
  const response = await fetch(`https://openlibrary.org${key}.json`, { signal })
  if (!response.ok) return undefined
  const doc = await response.json()
  const authors = await Promise.all((doc.authors ?? []).slice(0, 8).map(async (author: { key: string }) => {
    try { const r = await fetch(`https://openlibrary.org${author.key}.json`, { signal }); const a = await r.json(); return a.name as string }
    catch { return 'Unknown author' }
  }))
  return { key, title: doc.title ?? 'Untitled', authors: authors.length ? authors : ['Unknown author'], cover: doc.covers?.[0] ? `https://covers.openlibrary.org/b/id/${doc.covers[0]}-L.jpg` : undefined, subjects: (doc.subjects ?? []).slice(0, 12), provider: 'Open Library', sourceUrl: `https://openlibrary.org${key}`, description: typeof doc.description === 'string' ? doc.description : doc.description?.value }
}

export async function searchGoogleBooks(query: string, signal?: AbortSignal): Promise<Book[]> {
  const url = new URL('https://www.googleapis.com/books/v1/volumes')
  url.searchParams.set('q', query || 'fiction')
  url.searchParams.set('maxResults', '12')
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Google Books returned ${response.status}`)
  const data = await response.json()
  return (data.items ?? []).map((item: any): Book => {
    const info = item.volumeInfo ?? {}
    return { key: item.id, title: info.title ?? 'Untitled', subtitle: info.subtitle, authors: info.authors ?? ['Unknown author'], cover: info.imageLinks?.thumbnail?.replace('http:', 'https:'), year: Number.parseInt(info.publishedDate ?? '', 10) || undefined, subjects: info.categories ?? [], provider: 'Google Books', sourceUrl: info.infoLink ?? `https://books.google.com/books?id=${item.id}`, description: info.description, isbn: info.industryIdentifiers?.[0]?.identifier }
  })
}
