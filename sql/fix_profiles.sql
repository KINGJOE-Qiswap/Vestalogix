create table if not exists public.profiles (
  pi_uid text primary key,
  pi_username text unique,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Public read for avatar/display name" on public.profiles;

create policy "Allow select"
  on public.profiles for select
  using (true);

create policy "Allow insert"
  on public.profiles for insert
  with check (true);

create policy "Allow update"
  on public.profiles for update
  using (true);
