-- ROADMAP accounts, progress and certificates
-- Run this once in the Supabase project's SQL editor.
--
-- What it does:
--   progress      one row per account holding that person's milestone ticks
--   certificates  one row per completed track, one per person per track, never
--                 editable afterwards, plus a public function that lets anyone
--                 verify a certificate by its ID without exposing the account
-- Every table has row-level security on, so the public anon key shipped in the
-- page can only ever reach the signed-in person's own rows.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- progress
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "read own progress"   on public.progress;
drop policy if exists "insert own progress" on public.progress;
drop policy if exists "update own progress" on public.progress;

create policy "read own progress"   on public.progress for select using (auth.uid() = user_id);
create policy "insert own progress" on public.progress for insert with check (auth.uid() = user_id);
create policy "update own progress" on public.progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------------ certificates
create table if not exists public.certificates (
  id               uuid primary key default gen_random_uuid(),
  public_id        text not null unique,
  user_id          uuid not null references auth.users (id) on delete cascade,
  path_id          text not null,
  holder_name      text not null check (char_length(holder_name) between 2 and 60),
  track_title      text not null,
  track_title_alt  text not null default '',
  milestones_done  int  not null check (milestones_done > 0),
  milestones_total int  not null check (milestones_total >= milestones_done),
  projects         jsonb not null default '[]'::jsonb,
  lang             text not null default 'en' check (lang in ('en', 'ar')),
  issued_at        timestamptz not null default now(),
  unique (user_id, path_id)          -- one certificate per person per track, for good
);

create index if not exists certificates_user_idx on public.certificates (user_id);

alter table public.certificates enable row level security;

drop policy if exists "read own certificates"   on public.certificates;
drop policy if exists "insert own certificates" on public.certificates;

create policy "read own certificates"   on public.certificates for select using (auth.uid() = user_id);
create policy "insert own certificates" on public.certificates for insert with check (auth.uid() = user_id);
-- deliberately no update and no delete policy: an issued certificate cannot be
-- rewritten or quietly replaced afterwards.

-- ------------------------------------------------------- public verification
-- Anyone may call this with a certificate ID. It returns only what is printed on
-- the certificate, never the account, the email or the user id behind it.
create or replace function public.verify_certificate(p_id text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'public_id',        c.public_id,
    'holder_name',      c.holder_name,
    'track_title',      c.track_title,
    'track_title_alt',  c.track_title_alt,
    'milestones_done',  c.milestones_done,
    'milestones_total', c.milestones_total,
    'issued_at',        c.issued_at,
    'lang',             c.lang
  )
  from public.certificates c
  where upper(c.public_id) = upper(trim(p_id))
  limit 1;
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- ---------------------------------------------------------------- privileges
-- Row-level security decides which rows; these grants decide which operations.
-- Both are needed. Created over SQL, so the tables have no grants by default.
grant usage on schema public to anon, authenticated;

grant select, insert, update on public.progress     to authenticated;
grant select, insert          on public.certificates to authenticated;

-- anon gets nothing on the tables themselves: the public verification page goes
-- through verify_certificate() only, which is granted above.
revoke all on public.progress     from anon;
revoke all on public.certificates from anon;

-- ------------------------------------------------- signed credentials (2026-12-12)
-- The certificate row is now issued by the site's own server, which signs it.
-- A row without a signature is not a certificate, so the browser loses the right
-- to insert one: only the service role (server-side) can.
alter table public.certificates add column if not exists credential_jwt     text;
alter table public.certificates add column if not exists credential_payload jsonb;
alter table public.certificates add column if not exists credential_sha256  text;
alter table public.certificates add column if not exists credential_kid     text;
alter table public.certificates add column if not exists signed_at         timestamptz;

drop policy if exists "insert own certificates" on public.certificates;
revoke insert on public.certificates from authenticated;

-- the public read for the credential file: returns only the signed artefact
create or replace function public.credential_record(p_id text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'public_id', c.public_id,
    'credential_jwt', c.credential_jwt,
    'credential_sha256', c.credential_sha256,
    'issued_at', c.issued_at
  )
  from public.certificates c
  where upper(c.public_id) = upper(trim(p_id))
  limit 1;
$$;
revoke all on function public.credential_record(text) from public;
grant execute on function public.credential_record(text) to anon, authenticated;

-- evidence attached to each milestone, copied into the signed credential at issue time
alter table public.certificates add column if not exists evidence jsonb;
