# Google OAuth & Supabase Setup Guide

1. **Create a Supabase project** at https://supabase.com and run `supabase/migrations/001_initial_schema.sql` in the SQL Editor.
2. **Create Google OAuth credentials** in Google Cloud Console:
   - APIs & Services → Credentials → Create Credentials → OAuth Client ID (Web application).
   - Authorized redirect URI: `https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback`.
3. **Enable Google provider in Supabase**:
   - Authentication → Providers → Google → Paste your Client ID and Client Secret (never commit secrets to GitHub).
4. **Configure frontend environment**:
   - Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
