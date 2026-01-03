/*
  # Create Kisses Table

  ## Query Description: Creates a table to store kiss locations and timestamps.
  
  ## Metadata:
  - Schema-Category: "Safe"
  - Impact-Level: "Low"
  - Requires-Backup: false
  - Reversible: true
  
  ## Structure Details:
  - Table: kisses
  - Columns: id, user_id, latitude, longitude, created_at
  
  ## Security Implications:
  - RLS Enabled
  - Policies for Insert, Select, Delete for authenticated users
*/

create table if not exists public.kisses (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  latitude double precision,
  longitude double precision,
  created_at timestamp with time zone not null default now(),
  constraint kisses_pkey primary key (id)
);

alter table public.kisses enable row level security;

create policy "Users can insert their own kisses"
on public.kisses
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can view their own kisses"
on public.kisses
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can delete their own kisses"
on public.kisses
for delete
to authenticated
using (auth.uid() = user_id);
