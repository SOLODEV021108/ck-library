# Development status

Updated: 2026-12-29

## Phase 1: product foundation — complete

- Vite, React, TypeScript, base styling, catalogue provider adapters, route structure, migration, and project documentation.

## Phase 2: discovery experience — initial slice complete

- Responsive home, search, subject, book details, and personal shelf pages.
- Open Library and Google Books live search with source labels, links, and year sorting.
- Remaining: full author and edition route pages, advanced filters, and richer editorial collection curation.

## Phase 3–4: catalogue providers and search — initial slice complete

- Public Open Library and Google Books APIs; transient in-memory search cache; errors isolated per provider.
- Remaining: server-side scheduled refresh, persistent normalized catalogue ingestion, duplicate resolution, pagination, and other permitted providers.

## Phase 5–6: accounts and administration — initial slice complete

- Supabase email/password and Google OAuth entry points; first-login profile/role trigger; RLS migration; admin-only provider enable/disable page.
- Remaining: cross-device library sync, password reset and email verification UX, provider credentials and health checks, catalogue/user administration, audit coverage, and server-side admin operations.

## Phase 7–8: reader and personal library — initial slice complete

- Device-local TXT, EPUB, and browser-native PDF reading; local saved-book shelf.
- Remaining: persistent progress, themes/TOC/bookmarks/notes, audiobook playback, user lists, listening history, and Supabase sync.

## Phase 9–10: quality and deployment — local checks complete, Pages configured

- CI and Pages workflows are defined; production build, four provider tests, lint, and npm audit pass locally.
- Public GitHub Pages site is configured at `https://solodev021108.github.io/ck-library/`; deployment verification is pending the branch workflow run.
- Supabase project credentials, Google OAuth credentials, and migration application remain external setup items.
