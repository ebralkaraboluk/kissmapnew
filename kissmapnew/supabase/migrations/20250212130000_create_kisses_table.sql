/*
  # Create Kisses Table
  Creates a table to store kiss locations and timestamps.

  ## Query Description:
  1. Creates 'kisses' table with location data (lat/long)
  2. Links to auth.users
  3. Sets up RLS policies for security
  
  ## Metadata:
  - Schema-Category: "Safe"
  - Impact-Level: "Medium"
  - Requires-Backup: false
  - Reversible: true
  
  ## Structure Details:
  - Table: kisses
  - Columns: id, user_id, latitude, longitude, created_at
  
  ## Security Implications:
  - RLS Enabled
  - Users can only see and insert their own data
*/

-- Create the table
create table if not exists public.kisses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  latitude float not null,
  longitude float not null,
  created_at timestamptz default now() not null
);

-- Enable RLS
alter table public.kisses enable row level security;

-- Create policies
create policy "Users can view their own kisses"
  on public.kisses for select
  using (auth.uid() = user_id);

create policy "Users can insert their own kisses"
  on public.kisses for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own kisses"
  on public.kisses for delete
  using (auth.uid() = user_id);
