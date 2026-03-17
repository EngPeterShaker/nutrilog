-- ═══════════════════════════════════════════════
-- NutriLog Phase 4: Notion Integration
-- ═══════════════════════════════════════════════

-- Add Notion workspace metadata for display in Settings
alter table public.profiles
  add column if not exists notion_workspace_name text,
  add column if not exists notion_workspace_icon text,
  add column if not exists notion_connected_at timestamptz;

-- Table to store signed OAuth state tokens (prevent CSRF)
create table if not exists public.oauth_states (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  state_token text not null unique,
  provider text not null default 'notion',
  created_at timestamptz default now(),
  expires_at timestamptz default (now() + interval '10 minutes')
);

create index if not exists idx_oauth_states_token on public.oauth_states(state_token);

-- Auto-cleanup expired states (run via pg_cron or Supabase scheduled function)
-- DELETE FROM public.oauth_states WHERE expires_at < now();
