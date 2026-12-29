-- CK Library — Complete Supabase PostgreSQL Schema
-- Run in Supabase SQL Editor or via Supabase CLI migrations

create extension if not exists "pgcrypto";

-- 1. Roles & Profiles
create table if not exists public.roles (
  id text primary key,
  description text not null
);

insert into public.roles (id, description) values
  ('user', 'Registered reader'),
  ('moderator', 'Catalogue moderator'),
  ('admin', 'Platform administrator'),
  ('super_admin', 'Super administrator')
on conflict (id) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  avatar_url text,
  reading_goal int not null default 24,
  reading_streak int not null default 0,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid references public.profiles(id) on delete cascade,
  role_id text references public.roles(id) on delete restrict,
  assigned_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

-- 2. Catalogue Tables
create table if not exists public.works (
  id text primary key,
  title text not null,
  subtitle text,
  description text,
  first_publish_year int,
  created_at timestamptz not null default now()
);

create table if not exists public.authors (
  id text primary key,
  name text not null,
  bio text,
  portrait_url text,
  birth_date text,
  death_date text,
  source_provider text not null default 'openlibrary'
);

create table if not exists public.subjects (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text,
  parent_slug text
);

create table if not exists public.books (
  id text primary key,
  work_id text references public.works(id) on delete set null,
  title text not null,
  subtitle text,
  isbn_10 text,
  isbn_13 text,
  publisher text,
  publication_date date,
  publication_year int,
  language text default 'EN',
  page_count int,
  cover_url text,
  source_provider text not null,
  availability text not null default 'metadata_only',
  ebook_available boolean not null default false,
  audiobook_available boolean not null default false,
  indexed_at timestamptz not null default now()
);

create index if not exists idx_books_title on public.books using gin (to_tsvector('english', title));
create index if not exists idx_books_isbn13 on public.books (isbn_13);
create index if not exists idx_books_pub_year on public.books (publication_year desc);

-- 3. Personal Library & Progress
create table if not exists public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id text not null,
  shelf text not null check (shelf in ('want_to_read', 'currently_reading', 'completed', 'favorite')),
  progress int not null default 0 check (progress between 0 and 100),
  current_page int,
  last_read_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id text not null,
  book_title text not null,
  location text not null,
  label text,
  created_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id text not null,
  book_title text not null,
  highlight text,
  content text not null,
  created_at timestamptz not null default now()
);

-- 4. API Providers & Audit Logs (Admin only)
create table if not exists public.api_providers (
  id text primary key,
  name text not null,
  base_url text not null,
  enabled boolean not null default true,
  priority int not null default 1,
  rate_limit_per_min int not null default 60,
  cache_duration_min int not null default 60,
  auth_method text not null default 'none',
  last_checked_at timestamptz
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target text not null,
  details text,
  severity text not null default 'info',
  created_at timestamptz not null default now()
);

-- 5. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.user_library enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notes enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users manage own library" on public.user_library
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own notes" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Only admins read audit logs" on public.admin_audit_logs
  for select using (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = auth.uid() and ur.role_id in ('admin', 'super_admin')
    )
  );
