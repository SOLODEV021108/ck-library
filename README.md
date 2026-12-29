# CK Library

**Every Book. One Library.**

A global digital library, ebook discovery, reading, and audiobook platform combining an **Open Library-inspired catalogue architecture** with an **Apple TV-inspired dark editorial interface**.

## Key Features
- **Apple TV-inspired Design**: Deep `#09090B` obsidian surfaces, `#141418` cards, `#D6B36A` restrained gold accent, Playfair Display editorial titles, smooth horizontal carousels, and frosted glass navigation.
- **Multi-API Book Aggregation**: Live parallel search across **Open Library** and **Google Books**, with deduplication, ISBN matching, in-memory caching, and graceful error fallback.
- **Bibliographic Depth**: Dedicated Book Detail pages, Editions table, Subject taxonomy (16 nested categories), and Author profiles.
- **Ebook Reader & Audiobooks**: Dark/Sepia/Light themes, font scaling, progress tracking, bookmarking, personal TXT/MD upload, Web Speech TTS read-aloud, and a persistent mini audiobook player.
- **Personal Library**: Shelves (Currently Reading, Want to Read, Completed, Favorites), custom reading lists, notes, bookmarks, reading streak, and 2026 goal tracker.
- **Admin Dashboard**: Provider health checks, enable/disable toggles, masked credential display, catalogue table, and audit logs.
- **Supabase + Google OAuth Ready**: Includes PostgreSQL schema (`supabase/migrations/001_initial_schema.sql`) with Row Level Security (RLS).

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```

## Deployment
Push to `main` to deploy automatically via `.github/workflows/deploy.yml` to GitHub Pages. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in repository secrets.
