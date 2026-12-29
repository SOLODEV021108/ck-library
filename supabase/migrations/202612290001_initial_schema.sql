create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.roles (
  id smallint generated always as identity primary key,
  name text not null unique check (name in ('user','moderator','administrator','super_administrator'))
);
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id smallint not null references public.roles(id),
  assigned_by uuid references auth.users(id),
  assigned_at timestamptz not null default now(),
  primary key(user_id, role_id)
);

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  description text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  biography text,
  birth_date date,
  death_date date,
  portrait_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);
create table if not exists public.editions (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  publisher_id uuid references public.publishers(id),
  isbn_10 text,
  isbn_13 text,
  language text,
  format text,
  publication_date date,
  edition_number text,
  page_count integer check (page_count is null or page_count >= 0),
  unique(isbn_10), unique(isbn_13)
);
create table if not exists public.work_authors (
  work_id uuid not null references public.works(id) on delete cascade,
  author_id uuid not null references public.authors(id) on delete cascade,
  position smallint not null default 0,
  primary key(work_id, author_id)
);
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_id uuid references public.subjects(id),
  unique(name, parent_id)
);
create table if not exists public.work_subjects (
  work_id uuid not null references public.works(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  primary key(work_id, subject_id)
);
create table if not exists public.book_sources (
  id uuid primary key default gen_random_uuid(),
  work_id uuid references public.works(id) on delete cascade,
  edition_id uuid references public.editions(id) on delete cascade,
  provider text not null,
  provider_key text not null,
  source_url text not null,
  metadata jsonb not null default '{}'::jsonb,
  refreshed_at timestamptz not null default now(),
  check (work_id is not null or edition_id is not null),
  unique(provider, provider_key)
);
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions(id) on delete cascade,
  kind text not null check (kind in ('preview','borrow','purchase','public_domain','licensed_audio','public_domain_audio')),
  url text not null,
  provider text not null,
  checked_at timestamptz not null default now()
);

create table if not exists public.user_library (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  record_key text not null,
  metadata jsonb not null default '{}'::jsonb,
  shelf text not null default 'want_to_read' check (shelf in ('want_to_read','currently_reading','completed','favorite')),
  added_at timestamptz not null default now(),
  primary key(user_id, provider, record_key)
);
create table if not exists public.reading_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  record_key text not null,
  locator jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key(user_id, provider, record_key)
);
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null, record_key text not null, locator jsonb not null, label text,
  created_at timestamptz not null default now()
);
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null, record_key text not null, locator jsonb not null default '{}'::jsonb, body text not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, created_at timestamptz not null default now()
);
create table if not exists public.collection_books (
  collection_id uuid not null references public.collections(id) on delete cascade,
  provider text not null, record_key text not null, primary key(collection_id, provider, record_key)
);
create table if not exists public.api_providers (
  id uuid primary key default gen_random_uuid(), name text not null unique, enabled boolean not null default false,
  priority integer not null default 100, cache_seconds integer not null default 300, configuration jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.api_health (
  provider_id uuid primary key references public.api_providers(id) on delete cascade,
  status text not null default 'unknown', checked_at timestamptz, error_summary text
);
create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key, actor_id uuid references auth.users(id), action text not null,
  subject_type text not null, subject_id text, details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);

create index if not exists editions_work_idx on public.editions(work_id);
create index if not exists editions_pub_date_idx on public.editions(publication_date desc);
create index if not exists work_subjects_subject_idx on public.work_subjects(subject_id);
create index if not exists book_sources_work_idx on public.book_sources(work_id);
create index if not exists user_library_user_added_idx on public.user_library(user_id, added_at desc);
create index if not exists reading_progress_user_updated_idx on public.reading_progress(user_id, updated_at desc);
create index if not exists notes_user_book_idx on public.notes(user_id, provider, record_key);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs(created_at desc);

insert into public.roles(name) values ('user'),('moderator'),('administrator'),('super_administrator') on conflict do nothing;
insert into public.api_providers(name,enabled,priority,cache_seconds) values
  ('Open Library',true,10,300),('Google Books',true,20,300),('Internet Archive',false,30,900),
  ('Project Gutenberg',false,40,3600),('Standard Ebooks',false,50,3600),('LibriVox',false,60,1800)
on conflict(name) do nothing;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles ur join public.roles r on r.id=ur.role_id
    where ur.user_id=auth.uid() and r.name in ('administrator','super_administrator'));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,display_name,avatar_url)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url')
  on conflict(id) do nothing;
  insert into public.user_roles(user_id,role_id)
  select new.id,id from public.roles where name='user' on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.works enable row level security;
alter table public.authors enable row level security;
alter table public.publishers enable row level security;
alter table public.editions enable row level security;
alter table public.work_authors enable row level security;
alter table public.subjects enable row level security;
alter table public.work_subjects enable row level security;
alter table public.book_sources enable row level security;
alter table public.availability enable row level security;
alter table public.user_library enable row level security;
alter table public.reading_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notes enable row level security;
alter table public.collections enable row level security;
alter table public.collection_books enable row level security;
alter table public.api_providers enable row level security;
alter table public.api_health enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy profiles_self_read on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy profiles_self_update on public.profiles for update to authenticated using(id=auth.uid() or public.is_admin()) with check(id=auth.uid() or public.is_admin());
create policy roles_read on public.roles for select to authenticated using(true);
create policy user_roles_self_read on public.user_roles for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy catalogue_public_read on public.works for select to anon,authenticated using(true);
create policy authors_public_read on public.authors for select to anon,authenticated using(true);
create policy publishers_public_read on public.publishers for select to anon,authenticated using(true);
create policy editions_public_read on public.editions for select to anon,authenticated using(true);
create policy work_authors_public_read on public.work_authors for select to anon,authenticated using(true);
create policy subjects_public_read on public.subjects for select to anon,authenticated using(true);
create policy work_subjects_public_read on public.work_subjects for select to anon,authenticated using(true);
create policy book_sources_public_read on public.book_sources for select to anon,authenticated using(true);
create policy availability_public_read on public.availability for select to anon,authenticated using(true);

create policy user_library_owner_all on public.user_library for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy reading_progress_owner_all on public.reading_progress for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy bookmarks_owner_all on public.bookmarks for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy notes_owner_all on public.notes for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy collections_owner_all on public.collections for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy collection_books_owner_all on public.collection_books for all to authenticated using(exists(select 1 from public.collections c where c.id=collection_id and c.user_id=auth.uid())) with check(exists(select 1 from public.collections c where c.id=collection_id and c.user_id=auth.uid()));
create policy api_providers_admin_read on public.api_providers for select to authenticated using(public.is_admin());
create policy api_providers_admin_write on public.api_providers for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy api_health_admin_read on public.api_health for select to authenticated using(public.is_admin());
create policy api_health_admin_write on public.api_health for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy audit_admin_read on public.admin_audit_logs for select to authenticated using(public.is_admin());
create policy audit_admin_insert on public.admin_audit_logs for insert to authenticated with check(public.is_admin() and actor_id=auth.uid());

grant select on public.works,public.authors,public.publishers,public.editions,public.work_authors,public.subjects,public.work_subjects,public.book_sources,public.availability to anon,authenticated;
grant select,update on public.profiles to authenticated;
grant select on public.roles,public.user_roles to authenticated;
grant select,insert,update,delete on public.user_library,public.reading_progress,public.bookmarks,public.notes,public.collections,public.collection_books to authenticated;
grant select,insert,update,delete on public.api_providers,public.api_health to authenticated;
grant select,insert on public.admin_audit_logs to authenticated;
