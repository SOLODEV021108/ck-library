# Deployment

The public site is configured at `https://solodev021108.github.io/ck-library/` and uses the GitHub Actions publishing source.

## GitHub Pages

1. Push this project to a repository named `ck-library` on branch `main`.
2. In **Settings → Pages**, select **GitHub Actions** as the build and deployment source.
3. The `Checks` workflow runs on pull requests and pushes. The Pages workflow builds and deploys on pushes to `main` and manual dispatch.
4. If Supabase is configured, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as GitHub Actions repository variables. The anon key is public by design; never put a service-role key here.
5. Configure the same deployed origin in Supabase Auth URL settings and in the Google OAuth authorized redirect URI list. The Supabase callback is `https://<project-ref>.supabase.co/auth/v1/callback`.

Vite uses the `/ck-library/` base path in GitHub Actions. The build publishes `404.html` so direct React Router URLs return to the application shell.

## Before announcing production

- Confirm the Actions build and Pages deployment both completed successfully.
- Open the deployed URL and check home, search, details, and direct route refreshes.
- If Supabase is configured, test a real account flow and an RLS-protected library operation.
- Confirm all secret-bearing provider calls happen server-side.
