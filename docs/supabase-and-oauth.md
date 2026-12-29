# Supabase and OAuth setup

1. Create a Supabase project and apply `supabase/migrations/202612290001_initial_schema.sql` in the SQL editor or with the Supabase CLI.
2. Copy the project URL and anon/publishable key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The anon key is intended for browsers; never use a service-role key in this app.
3. In **Authentication → URL Configuration**, set the local and production site URLs and add callback redirects. For local development use `http://localhost:5173/`; add the exact Pages origin for production.
4. In **Authentication → Providers → Google**, enable Google and enter the OAuth client ID and secret from Google Cloud Console. In Google Cloud, configure the consent screen and add `https://<project-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI.
5. Create the first administrator by signing up the account, then use a trusted Supabase SQL session to assign the administrator role:

```sql
insert into public.user_roles(user_id, role_id)
select '<auth-user-uuid>', id from public.roles where name = 'administrator'
on conflict do nothing;
```

Ordinary users cannot grant roles to themselves. The service-role key must stay in a trusted server environment. The frontend currently supports sign-in, sign-up, Google OAuth, and administrator provider toggles; it does not expose account password reset or provider secret editing yet.
