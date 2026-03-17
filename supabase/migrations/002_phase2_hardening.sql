-- ═══════════════════════════════════════════════
-- NutriLog Phase 2: Production Hardening
-- ═══════════════════════════════════════════════

-- ─── API Usage Tracking (Rate Limiting) ───
create table if not exists public.api_usage (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  date date not null default current_date,
  count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, date)
);

alter table public.api_usage enable row level security;

create policy "Users see own usage"
  on public.api_usage for select
  using (auth.uid() = user_id);

-- Service role handles inserts/updates from API
create index if not exists idx_api_usage_user_date on public.api_usage(user_id, date);

-- Clean up old usage records (run via Supabase cron or pg_cron)
-- DELETE FROM public.api_usage WHERE date < current_date - interval '30 days';


-- ─── Daily Summaries (Materialized Cache) ───
create table if not exists public.daily_summaries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  date date not null,
  total_calories numeric(7,1) default 0,
  total_protein_g numeric(6,1) default 0,
  total_fat_g numeric(6,1) default 0,
  total_saturated_fat_g numeric(6,1) default 0,
  total_mufa_g numeric(6,1) default 0,
  total_pufa_g numeric(6,1) default 0,
  total_omega3_g numeric(6,2) default 0,
  total_omega6_g numeric(6,2) default 0,
  total_trans_fat_g numeric(6,1) default 0,
  total_carbs_g numeric(6,1) default 0,
  total_fiber_g numeric(6,1) default 0,
  total_sugar_g numeric(6,1) default 0,
  total_sodium_mg numeric(7,1) default 0,
  entry_count integer default 0,
  avg_confidence text,
  updated_at timestamptz default now(),
  unique (user_id, date)
);

alter table public.daily_summaries enable row level security;

create policy "Users see own summaries"
  on public.daily_summaries for select
  using (auth.uid() = user_id);

create index if not exists idx_daily_summaries_user_date
  on public.daily_summaries(user_id, date);


-- ─── Trigger: Auto-update daily_summaries on entry changes ───
create or replace function public.refresh_daily_summary()
returns trigger as $$
declare
  target_user_id uuid;
  target_date date;
begin
  -- Determine which user/date to refresh
  if TG_OP = 'DELETE' then
    target_user_id := OLD.user_id;
    target_date := OLD.date;
  else
    target_user_id := NEW.user_id;
    target_date := NEW.date;
  end if;

  -- Upsert the summary
  insert into public.daily_summaries (
    user_id, date,
    total_calories, total_protein_g, total_fat_g,
    total_saturated_fat_g, total_mufa_g, total_pufa_g,
    total_omega3_g, total_omega6_g, total_trans_fat_g,
    total_carbs_g, total_fiber_g, total_sugar_g,
    total_sodium_mg, entry_count, updated_at
  )
  select
    target_user_id,
    target_date,
    coalesce(sum(calories), 0),
    coalesce(sum(protein_g), 0),
    coalesce(sum(total_fat_g), 0),
    coalesce(sum(saturated_fat_g), 0),
    coalesce(sum(mufa_g), 0),
    coalesce(sum(pufa_g), 0),
    coalesce(sum(omega3_g), 0),
    coalesce(sum(omega6_g), 0),
    coalesce(sum(trans_fat_g), 0),
    coalesce(sum(total_carbs_g), 0),
    coalesce(sum(fiber_g), 0),
    coalesce(sum(sugar_g), 0),
    coalesce(sum(sodium_mg), 0),
    count(*),
    now()
  from public.food_entries
  where user_id = target_user_id and date = target_date
  on conflict (user_id, date) do update set
    total_calories = excluded.total_calories,
    total_protein_g = excluded.total_protein_g,
    total_fat_g = excluded.total_fat_g,
    total_saturated_fat_g = excluded.total_saturated_fat_g,
    total_mufa_g = excluded.total_mufa_g,
    total_pufa_g = excluded.total_pufa_g,
    total_omega3_g = excluded.total_omega3_g,
    total_omega6_g = excluded.total_omega6_g,
    total_trans_fat_g = excluded.total_trans_fat_g,
    total_carbs_g = excluded.total_carbs_g,
    total_fiber_g = excluded.total_fiber_g,
    total_sugar_g = excluded.total_sugar_g,
    total_sodium_mg = excluded.total_sodium_mg,
    entry_count = excluded.entry_count,
    updated_at = now();

  -- If old date differs from new date (entry moved dates), refresh old date too
  if TG_OP = 'UPDATE' and OLD.date != NEW.date then
    insert into public.daily_summaries (user_id, date, entry_count, updated_at)
    select OLD.user_id, OLD.date, count(*), now()
    from public.food_entries
    where user_id = OLD.user_id and date = OLD.date
    on conflict (user_id, date) do update set
      total_calories = (select coalesce(sum(calories),0) from public.food_entries where user_id = OLD.user_id and date = OLD.date),
      total_protein_g = (select coalesce(sum(protein_g),0) from public.food_entries where user_id = OLD.user_id and date = OLD.date),
      total_fat_g = (select coalesce(sum(total_fat_g),0) from public.food_entries where user_id = OLD.user_id and date = OLD.date),
      entry_count = (select count(*) from public.food_entries where user_id = OLD.user_id and date = OLD.date),
      updated_at = now();
  end if;

  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

drop trigger if exists trg_refresh_daily_summary on public.food_entries;
create trigger trg_refresh_daily_summary
  after insert or update or delete on public.food_entries
  for each row execute function public.refresh_daily_summary();


-- ─── Enhanced daily totals function using summaries table ───
create or replace function public.get_daily_totals_v2(
  p_user_id uuid,
  p_start_date date,
  p_end_date date
)
returns table (
  date date,
  total_calories numeric,
  total_protein_g numeric,
  total_fat_g numeric,
  total_saturated_fat_g numeric,
  total_mufa_g numeric,
  total_pufa_g numeric,
  total_omega3_g numeric,
  total_omega6_g numeric,
  total_carbs_g numeric,
  total_fiber_g numeric,
  total_sugar_g numeric,
  total_sodium_mg numeric,
  entry_count integer
) as $$
  select
    ds.date,
    ds.total_calories,
    ds.total_protein_g,
    ds.total_fat_g,
    ds.total_saturated_fat_g,
    ds.total_mufa_g,
    ds.total_pufa_g,
    ds.total_omega3_g,
    ds.total_omega6_g,
    ds.total_carbs_g,
    ds.total_fiber_g,
    ds.total_sugar_g,
    ds.total_sodium_mg,
    ds.entry_count
  from public.daily_summaries ds
  where ds.user_id = p_user_id
    and ds.date between p_start_date and p_end_date
    and ds.entry_count > 0
  order by ds.date;
$$ language sql security definer;


-- ─── Input Validation Constraints ───
alter table public.food_entries
  add constraint chk_calories_range check (calories is null or (calories >= 0 and calories <= 10000)),
  add constraint chk_protein_range check (protein_g is null or (protein_g >= 0 and protein_g <= 1000)),
  add constraint chk_fat_range check (total_fat_g is null or (total_fat_g >= 0 and total_fat_g <= 1000)),
  add constraint chk_carbs_range check (total_carbs_g is null or (total_carbs_g >= 0 and total_carbs_g <= 1000)),
  add constraint chk_portion_range check (portion_g is null or (portion_g >= 0 and portion_g <= 10000)),
  add constraint chk_sodium_range check (sodium_mg is null or (sodium_mg >= 0 and sodium_mg <= 50000));
