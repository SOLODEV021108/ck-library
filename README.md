# CK Library

**Every book. One library.** A dark, editorial book discovery experience built with React, TypeScript, Vite, and Supabase. Catalogue records come from Open Library and Google Books, with source attribution and links to provider records.

## What works today

- Search Open Library and Google Books together, with source filtering and publication-year sorting.
- Explore live catalogue results, book details, subjects, provider provenance, and source links.
- Save books locally in this browser, or sign in with Supabase email or Google OAuth when configured.
- Read personal TXT, EPUB, and PDF files in the in-browser reader. Uploaded files stay in the browser and are not sent to CK Library.
- Use the Supabase-backed provider switchboard from `/admin` with an authorized administrator account.

The repository is an active product foundation. Cross-device library sync, reading progress, annotations, audio playback, catalogue editing, user moderation, and full provider credential rotation are not implemented yet. See [development status](DEVELOPMENT_STATUS.md).

## Local development

Requirements: Node.js 22 or newer.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

The app can be explored without Supabase. In that mode, authentication is unavailable and saved books remain in this browser. For account sign-in and the admin provider switchboard, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, then apply the SQL migration in `supabase/migrations`.

```sh
npm run build
npm test
npm run lint
npm run preview
```

## Integrations and access

Search currently uses the public Open Library Search API and Google Books Volumes API. The app displays provider identity and a link to each record. A catalogue entry does not promise that a full text or audio copy is available. Readers only open files selected from the user's device.

Do not put service-role keys, Google OAuth client secrets, or other private credentials in `VITE_*` variables. Those variables are bundled into the public browser app. Add secret-bearing integrations through Supabase Edge Functions and server-side secrets.

## Deployment

The `Build and deploy to GitHub Pages` workflow builds the static frontend and deploys it from `main`. The `Checks` workflow runs TypeScript/Vite build and lint on pushes and pull requests. In the repository settings, set Pages to **GitHub Actions**. Optional Supabase URL and anon key can be set as Actions repository variables. Configure the matching production callback URLs in Supabase Auth and the Google OAuth client.

Setup details: [deployment](docs/deployment.md), [Supabase and OAuth](docs/supabase-and-oauth.md), [provider APIs](docs/provider-apis.md), and [database](docs/database.md).

## License

MIT. See [LICENSE](LICENSE).
