import { afterEach, describe, expect, it, vi } from 'vitest'
import { getBook, searchBooks, searchGoogleBooks } from './catalogue'

afterEach(() => vi.unstubAllGlobals())

describe('catalogue providers', () => {
  it('normalizes Open Library search records and preserves source provenance', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ docs: [{ key: '/works/OL123W', title: 'A Book', author_name: ['A. Writer'], cover_i: 900, first_publish_year: 2020, edition_count: 3, subject: ['Fiction'] }] }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const [book] = await searchBooks('a book')
    expect(book).toMatchObject({ key: '/works/OL123W', title: 'A Book', authors: ['A. Writer'], year: 2020, provider: 'Open Library', sourceUrl: 'https://openlibrary.org/works/OL123W' })
    expect(book.cover).toContain('/900-L.jpg')
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('q=a+book')
  })

  it('surfaces provider failures instead of returning fake catalogue results', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('unavailable', { status: 503 })))
    await expect(searchBooks('a different query')).rejects.toThrow('Open Library returned 503')
  })

  it('normalizes Google Books and upgrades insecure cover URLs', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ items: [{ id: 'volume-1', volumeInfo: { title: 'A Google Book', authors: ['G. Writer'], imageLinks: { thumbnail: 'http://books.example/cover' }, publishedDate: '2018-04' } }] }), { status: 200 })))
    const [book] = await searchGoogleBooks('google query')
    expect(book).toMatchObject({ key: 'volume-1', title: 'A Google Book', provider: 'Google Books', year: 2018, sourceUrl: 'https://books.google.com/books?id=volume-1' })
    expect(book.cover).toBe('https://books.example/cover')
  })

  it('resolves a Google Books detail record by volume id', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ volumeInfo: { title: 'A Google Book', authors: ['G. Writer'] } }), { status: 200 })))
    await expect(getBook('volume-1')).resolves.toMatchObject({ key: 'volume-1', title: 'A Google Book', provider: 'Google Books' })
  })
})
