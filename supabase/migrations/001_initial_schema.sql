-- ═══════════════════════════════════════════════
-- NutriLog Database Schema
-- Run this in Supabase SQL Editor or as a migration
-- ═══════════════════════════════════════════════

-- ─── Profiles ───
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  email text,
  avatar_url text,
  daily_calorie_goal integer default 2000,
  daily_protein_goal_g numeric(5,1) default 150.0,
  timezone text default 'UTC',
  notion_access_token text,
  notion_database_id text,
  notion_sync_enabled boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Drop existing trigger if exists, then create
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─── Food Entries ───
create table if not exists public.food_entries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  food_name text not null,
  description text,
  date date not null,
  logged_at timestamptz default now(),

  -- Portion
  portion_g numeric(6,1),

  -- Macros
  calories numeric(6,1),
  protein_g numeric(5,1),
  total_fat_g numeric(5,1),
  saturated_fat_g numeric(5,1),
  mufa_g numeric(5,1),
  pufa_g numeric(5,1),
  trans_fat_g numeric(5,1),
  omega3_g numeric(5,2),
  omega6_g numeric(5,2),
  total_carbs_g numeric(5,1),
  fiber_g numeric(5,1),
  sugar_g numeric(5,1),
  sodium_mg numeric(6,1),

  -- Meta
  confidence text check (confidence in ('low', 'medium', 'high')),
  ai_notes text,
  was_edited boolean default false,
  edited_fields text[] default '{}',
  image_path text,
  notion_synced boolean default false,

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index if not exists idx_food_entries_user_date on public.food_entries(user_id, date);
create index if not exists idx_food_entries_date on public.food_entries(date);
create index if not exists idx_food_entries_created on public.food_entries(created_at);

-- RLS
alter table public.food_entries enable row level security;

create policy "Users see own entries"
  on public.food_entries for select
  using (auth.uid() = user_id);

create policy "Users insert own entries"
  on public.food_entries for insert
  with check (auth.uid() = user_id);

create policy "Users update own entries"
  on public.food_entries for update
  using (auth.uid() = user_id);

create policy "Users delete own entries"
  on public.food_entries for delete
  using (auth.uid() = user_id);


-- ─── Daily Totals Function ───
create or replace function public.get_daily_totals(
  p_user_id uuid,
  p_start_date date,
  p_end_date date
)
returns table (
  date date,
  total_calories numeric,
  total_protein_g numeric,
  total_fat_g numeric,
  total_carbs_g numeric,
  entry_count bigint
) as $$
  select
    fe.date,
    sum(fe.calories) as total_calories,
    sum(fe.protein_g) as total_protein_g,
    sum(fe.total_fat_g) as total_fat_g,
    sum(fe.total_carbs_g) as total_carbs_g,
    count(*) as entry_count
  from public.food_entries fe
  where fe.user_id = p_user_id
    and fe.date between p_start_date and p_end_date
  group by fe.date
  order by fe.date;
$$ language sql security definer;


-- ─── Storage Bucket ───
-- Run this in Supabase dashboard > Storage, or via SQL:
insert into storage.buckets (id, name, public)
values ('food-images', 'food-images', false)
on conflict (id) do nothing;

-- Storage RLS: users can only manage their own folder
create policy "Users manage own food images"
  on storage.objects for all
  using (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
