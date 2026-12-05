create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'farmer' check (role in ('farmer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  category text not null default 'agriculture',
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.crops (
  id uuid primary key default gen_random_uuid(),
  name_en text not null unique,
  name_bn text not null,
  season text,
  guidance_en text not null default '',
  guidance_bn text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.market_prices (
  id uuid primary key default gen_random_uuid(),
  crop_name text not null,
  market_name text not null,
  price numeric(10, 2) not null check (price >= 0),
  unit text not null default 'kg',
  currency text not null default 'BDT',
  recorded_at timestamptz not null default now()
);

create table if not exists public.farmer_guides (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_bn text not null,
  body_en text not null,
  body_bn text not null,
  category text not null default 'general',
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.news enable row level security;
alter table public.crops enable row level security;
alter table public.market_prices enable row level security;
alter table public.farmer_guides enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id or (select public.is_admin()));

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
  on public.profiles for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Anyone can read news" on public.news;
create policy "Anyone can read news" on public.news for select to anon, authenticated using (true);
drop policy if exists "Admins can manage news" on public.news;
create policy "Admins can manage news" on public.news for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Anyone can read crops" on public.crops;
create policy "Anyone can read crops" on public.crops for select to anon, authenticated using (true);
drop policy if exists "Anyone can read market prices" on public.market_prices;
create policy "Anyone can read market prices" on public.market_prices for select to anon, authenticated using (true);
drop policy if exists "Admins can manage market prices" on public.market_prices;
create policy "Admins can manage market prices" on public.market_prices for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
drop policy if exists "Anyone can read farmer guides" on public.farmer_guides;
create policy "Anyone can read farmer guides" on public.farmer_guides for select to anon, authenticated using (true);

grant select, insert, update, delete on public.news to authenticated;
grant select on public.news, public.crops, public.market_prices, public.farmer_guides to anon, authenticated;
grant insert, delete on public.market_prices to authenticated;
grant select, update on public.profiles to authenticated;

insert into public.crops (name_en, name_bn, season, guidance_en, guidance_bn)
values
  ('Rice', 'ধান', 'Aman', 'Maintain even water during tillering; monitor for common pests.', 'কুশি গজানোর সময় সমান পানি রাখুন এবং সাধারণ পোকার জন্য নজর রাখুন।'),
  ('Tomato', 'টমেটো', 'Winter', 'Use healthy seedlings and stake plants early.', 'সুস্থ চারা ব্যবহার করুন এবং গাছ বড় হওয়ার আগেই খুঁটি দিন。')
on conflict (name_en) do nothing;
