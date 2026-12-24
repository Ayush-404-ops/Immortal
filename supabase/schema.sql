-- Visitor notes table for Immortal Portfolio (Supabase Postgres)
-- Run this once in the Supabase SQL Editor before deploying api/notes.ts.

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Anonymous' check (char_length(name) <= 40),
  message text not null check (char_length(message) between 1 and 280),
  status text not null default 'pending' check (status in ('pending', 'approved')),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_notes_status_created_at
  on public.notes (status, created_at desc);

create index if not exists idx_notes_ip_hash_created_at
  on public.notes (ip_hash, created_at desc);

-- Enable Row Level Security with no anon write policies.
-- api/notes.ts uses SUPABASE_SERVICE_ROLE_KEY strictly on the server.
alter table public.notes enable row level security;

create policy "Public can read approved notes"
  on public.notes
  for select
  using (status = 'approved');
