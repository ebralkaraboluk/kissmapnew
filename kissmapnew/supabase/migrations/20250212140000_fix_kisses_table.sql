/*
  # Fix Kisses Table and Policies
  
  ## Query Description:
  Bu migrasyon, 'kisses' tablosunun ve politikalarının varlığını kontrol eder.
  Eğer tablo veya politikalar zaten varsa hata vermez, yoksa oluşturur.
  Bu işlem veri kaybına yol açmaz.

  ## Metadata:
  - Schema-Category: "Safe"
  - Impact-Level: "Low"
  - Requires-Backup: false
  - Reversible: true
*/

-- Kisses tablosunu güvenli bir şekilde oluştur (Eğer yoksa)
do $$
begin
  if not exists (select from pg_tables where schemaname = 'public' and tablename = 'kisses') then
    create table public.kisses (
      id uuid default gen_random_uuid() primary key,
      user_id uuid references auth.users not null,
      latitude float not null,
      longitude float not null,
      created_at timestamptz default now()
    );
    alter table public.kisses enable row level security;
  end if;
end
$$;

-- Politikaları güvenli bir şekilde oluştur (Eğer yoksa)
do $$
begin
  -- Insert politikası
  if not exists (
    select from pg_policies 
    where tablename = 'kisses' 
    and policyname = 'Users can insert their own kisses'
  ) then
    create policy "Users can insert their own kisses" 
    on public.kisses for insert 
    with check (auth.uid() = user_id);
  end if;

  -- Select politikası
  if not exists (
    select from pg_policies 
    where tablename = 'kisses' 
    and policyname = 'Users can view their own kisses'
  ) then
    create policy "Users can view their own kisses" 
    on public.kisses for select 
    using (auth.uid() = user_id);
  end if;
end
$$;
