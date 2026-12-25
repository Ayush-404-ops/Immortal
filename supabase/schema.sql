-- Sticky-note board schema for Immortal Portfolio (Supabase Postgres)
-- Run in the Supabase SQL Editor before deploying api/notes.ts.

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  name text check (name is null or char_length(name) <= 40),
  message text not null check (char_length(message) between 1 and 280),
  color text not null default 'yellow'
    check (color in ('yellow', 'pink', 'mint', 'blue', 'lavender')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

-- If upgrading an existing table created in an earlier phase:
alter table public.notes
  add column if not exists color text not null default 'yellow';

alter table public.notes
  drop constraint if exists notes_color_check;
alter table public.notes
  add constraint notes_color_check
  check (color in ('yellow', 'pink', 'mint', 'blue', 'lavender'));

alter table public.notes
  drop constraint if exists notes_status_check;
alter table public.notes
  add constraint notes_status_check
  check (status in ('pending', 'approved', 'rejected'));

create index if not exists idx_notes_status_created_at
  on public.notes (status, created_at desc);

create index if not exists idx_notes_ip_hash_created_at
  on public.notes (ip_hash, created_at desc);

-- Enable Row Level Security; api/notes.ts uses SUPABASE_SERVICE_ROLE_KEY server-side only.
alter table public.notes enable row level security;

drop policy if exists "Public can read approved notes" on public.notes;
create policy "Public can read approved notes"
  on public.notes
  for select
  using (status = 'approved');
