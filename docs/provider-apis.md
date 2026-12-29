# Provider APIs

## Current adapters

The browser currently calls:

- Open Library Search API: `https://openlibrary.org/search.json`
- Open Library work records: `https://openlibrary.org/<work-key>.json`
- Open Library covers: `https://covers.openlibrary.org/b/id/<cover-id>-L.jpg`
- Google Books volumes: `https://www.googleapis.com/books/v1/volumes`

Both providers normalize into the shared `Book` interface in `src/catalogue.ts`: provider key, title, authors, cover, subjects, publication year, source URL, and optional description/ISBN. Search failures are isolated so one provider can still return results if another is unavailable. Search responses are cached in memory for five minutes.

## Adding a provider

Add an adapter that returns the shared `Book` shape, retains source provenance, and links to the provider's access page. Cache within provider limits, handle aborts/errors, and do not infer free full-text access from metadata. Providers requiring secrets must be called through Supabase Edge Functions or another trusted backend; never send secret keys to browser code.

Providers listed but not yet integrated include Internet Archive, Project Gutenberg, Standard Ebooks, and LibriVox.
