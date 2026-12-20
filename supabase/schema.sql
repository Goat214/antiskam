-- Supabase SQL Editor'da ishga tushiring
create extension if not exists "pgcrypto";

create table if not exists public.checks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  input_type text not null check (input_type in ('sms', 'url', 'contract')),
  input_text text not null,
  risk_score integer not null check (risk_score between 0 and 100),
  summary text,
  result jsonb not null
);

create index if not exists checks_created_at_idx on public.checks (created_at desc);

-- MVP: Auth yo'q, shuning uchun anon kalitga ochiq siyosat.
-- Production'da Auth qo'shib, user_id bo'yicha cheklang!
alter table public.checks enable row level security;

create policy "anon can insert checks" on public.checks
  for insert to anon with check (true);

create policy "anon can read checks" on public.checks
  for select to anon using (true);
