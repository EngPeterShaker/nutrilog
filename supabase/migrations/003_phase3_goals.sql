-- ═══════════════════════════════════════════════
-- NutriLog Phase 3: Goals & Dashboard Enhancements
-- ═══════════════════════════════════════════════

-- Add missing goal columns to profiles
alter table public.profiles
  add column if not exists daily_fat_goal_g numeric(5,1) default 70.0,
  add column if not exists daily_carb_goal_g numeric(5,1) default 250.0;
