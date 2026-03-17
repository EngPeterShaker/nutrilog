# Deployment Guide

Step-by-step instructions for taking NutriLog from a local dev folder to a live production app. The whole process takes about 45–60 minutes if you're doing it for the first time.

## Prerequisites

- Node.js 18+ installed
- A GitHub account (for Vercel integration)
- A credit card for Supabase Pro if you expect >500 monthly active users (free tier is fine to start)

## Overview: What Depends on What

The dependencies form a specific order. Skip ahead and you'll end up backtracking.

```
1. Supabase project    → gives you DB URL + keys
2. Google Cloud OAuth   → gives you client ID for Supabase Auth
3. Anthropic API key    → gives you AI analysis capability
4. Vercel deployment    → gives you production URL
5. Supabase redirect    → needs production URL from step 4
6. Notion integration   → needs production URL from step 4 (optional)
```

## Step 1: Create the Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Pick a region close to your users (this affects latency for every DB query)
3. Set a strong database password — save it somewhere, you'll need it if you ever use the Supabase CLI directly
4. Wait for the project to finish provisioning (~2 minutes)

### Run Migrations

Go to **SQL Editor** and run each migration file in order. Copy-paste the contents of each file and execute:

```
supabase/migrations/001_initial_schema.sql    → tables, RLS, triggers, storage bucket
supabase/migrations/002_phase2_hardening.sql  → api_usage, daily_summaries, constraints
supabase/migrations/003_phase3_goals.sql      → fat/carb goal columns
supabase/migrations/004_phase4_notion.sql     → workspace metadata, oauth_states table
```

**Verify:** After running all four, go to **Table Editor** and confirm you see: `profiles`, `food_entries`, `daily_summaries`, `api_usage`, `oauth_states`.

### Configure Storage

Go to **Storage** and verify the `food-images` bucket was created by migration 001. If not, create it manually:
- Name: `food-images`
- Public: No (RLS controls access)

### Copy API Credentials

Go to **Settings > API** and copy:

| Value | Where it goes | Build-time? | Secret? |
|-------|--------------|-------------|---------|
| Project URL | `VITE_SUPABASE_URL` | Yes (VITE_ prefix) | No |
| `anon` public key | `VITE_SUPABASE_ANON_KEY` | Yes (VITE_ prefix) | No |
| `service_role` key | `SUPABASE_SERVICE_ROLE_KEY` | No (server only) | **YES** |

The `VITE_` prefix matters. Vite exposes variables with this prefix to the browser bundle. The `service_role` key must NEVER have the `VITE_` prefix — it bypasses RLS and has full database access.

## Step 2: Set Up Google OAuth

NutriLog supports Google sign-in and magic link email. Google OAuth requires a Google Cloud project.

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (or use an existing one)
3. Go to **APIs & Services > OAuth consent screen**
   - User type: **External**
   - App name: `NutriLog`
   - Support email: yours
   - Authorized domains: add `supabase.co` (required for the auth callback)
   - Save and continue through the scopes step (no special scopes needed)
4. Go to **APIs & Services > Credentials**
   - Click **Create Credentials > OAuth client ID**
   - Application type: **Web application**
   - Name: `NutriLog`
   - Authorized redirect URIs: add your Supabase callback URL:
     ```
     https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
     ```
     (Find your project ref in Supabase Settings > General)
5. Copy the **Client ID** and **Client Secret**

### Configure in Supabase

Go to **Authentication > Providers > Google**:
- Enable it
- Paste your Client ID and Client Secret
- Save

### Enable Email Auth

Go to **Authentication > Providers > Email**:
- Confirm it's enabled (it is by default)
- "Confirm email" should be ON for production
- Magic links are the default method (no passwords)

## Step 3: Get an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account or sign in
3. Go to **API Keys** and create a new key
4. Copy it — this goes in `ANTHROPIC_API_KEY`

**Cost note:** At 100 users doing 3 meals/day, expect $30–90/month in API costs. The rate limiter defaults to 15 analyses per user per day. Adjust with `DAILY_ANALYSIS_LIMIT`.

## Step 4: Deploy to Vercel

### Option A: GitHub Integration (Recommended)

1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click **Add New > Project**
4. Import your GitHub repository
5. Framework preset: Vite (should auto-detect)
6. **Before deploying**, add environment variables (next section)
7. Click **Deploy**

### Option B: CLI Deploy

```bash
npm i -g vercel
cd nutrilog
vercel
```

Follow the prompts. Then add environment variables in the Vercel dashboard.

### Environment Variables in Vercel

Go to **Project Settings > Environment Variables** and add:

| Variable | Value | Environments |
|----------|-------|-------------|
| `VITE_SUPABASE_URL` | `https://xxx.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` (anon key) | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` (service role) | Production, Preview, Development |
| `ANTHROPIC_API_KEY` | `sk-ant-api03-...` | Production, Preview, Development |
| `DAILY_ANALYSIS_LIMIT` | `15` | Production, Preview, Development |

**Sensitive variables** (`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`) — Vercel encrypts these and only exposes them to serverless functions at runtime. They're never in the browser bundle.

After adding variables, **redeploy** (Vercel > Deployments > latest > Redeploy).

### Note Your Production URL

After deploying, Vercel gives you a URL like `https://nutrilog-abc123.vercel.app`. You need this for the next step.

**Custom domain (optional):** In Vercel Project Settings > Domains, add your domain and follow DNS instructions.

## Step 5: Update Supabase Redirect URLs

This is the step people forget, and then auth silently fails.

Go to **Supabase > Authentication > URL Configuration**:

| Field | Value |
|-------|-------|
| Site URL | `https://your-domain.vercel.app` (your production URL) |
| Redirect URLs | Add ALL of these: |
| | `https://your-domain.vercel.app` |
| | `https://your-domain.vercel.app/**` |
| | `http://localhost:3000` (keep for local dev) |

If you have a custom domain, add that too.

**Why this matters:** After Google OAuth or magic link click, Supabase redirects the user back to your app. If the URL isn't in this list, the redirect silently fails and users see a blank page.

## Step 6: Generate PWA Icons

Run this locally before pushing to GitHub (or in a CI step):

```bash
npm run generate-icons
```

This creates:
- `public/icons/icon-192.png`
- `public/icons/icon-512.png`
- `public/og-image.png`

Commit and push these files. Without them, the PWA manifest references missing images and social sharing previews are blank.

## Step 7: Notion Integration (Optional)

Skip this if you don't need Notion sync. Users will see "not configured" in Settings, which is fine.

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. **New integration** → choose **Public** (not internal)
3. Name: `NutriLog`
4. Redirect URI: `https://your-domain.vercel.app/api/notion/callback`
5. Capabilities: enable **Read content** and **Insert content**
6. Copy the OAuth client ID and secret

Add to Vercel environment variables:

| Variable | Value |
|----------|-------|
| `NOTION_CLIENT_ID` | from Notion |
| `NOTION_CLIENT_SECRET` | from Notion |
| `NOTION_REDIRECT_URI` | `https://your-domain.vercel.app/api/notion/callback` |

Redeploy after adding.

## Step 8: Verify Everything Works

Test this checklist on your production URL:

- [ ] Landing page loads with correct fonts and styling
- [ ] "Get Started" opens the login modal
- [ ] Google sign-in completes and redirects back to the dashboard
- [ ] Magic link email arrives and clicking it logs you in
- [ ] "Log Food" → type a description → "Analyze with AI" returns macro estimates
- [ ] Editing a value shows the "EDITED" badge
- [ ] "Log This Meal" saves to the dashboard
- [ ] Summary cards show correct totals
- [ ] Fat breakdown bar renders
- [ ] Trends tab shows a chart (after logging at least one meal)
- [ ] Settings → Save Goals persists after refresh
- [ ] Export → Copy CSV produces valid data
- [ ] (If Notion configured) Settings → Connect Notion completes the OAuth flow
- [ ] (If Notion configured) Dashboard → Sync pushes entries to your Notion database
- [ ] On mobile: "Add to Home Screen" prompt appears (may need a second visit)
- [ ] Sign out works

## Post-Deployment

### Custom Domain

Vercel: **Project Settings > Domains** → add your domain → update DNS.

After adding the domain, update:
1. Supabase redirect URLs (add the custom domain)
2. Google OAuth authorized redirect URIs (replace `supabase.co` callback domain isn't affected, but add `your-domain.com` to authorized JS origins)
3. Notion redirect URI (if configured)

### Monitoring

Vercel provides function logs at **Project > Functions**. Check these if analysis requests fail.

Supabase provides:
- **Database > Query Performance** for slow queries
- **Auth > Users** for signups
- **Storage > Usage** for image storage consumption

### Database Maintenance

The `oauth_states` table accumulates expired rows. Set up a scheduled cleanup:

In Supabase SQL Editor, enable `pg_cron` (Extensions page), then:

```sql
select cron.schedule(
  'cleanup-oauth-states',
  '0 3 * * *',
  $$DELETE FROM public.oauth_states WHERE expires_at < now()$$
);

select cron.schedule(
  'cleanup-old-api-usage',
  '0 4 * * *',
  $$DELETE FROM public.api_usage WHERE date < current_date - interval '90 days'$$
);
```

### Image Storage Cleanup (Optional)

To auto-delete food images older than 90 days, create a Supabase Edge Function or pg_cron job:

```sql
-- List image paths older than 90 days (run manually first to verify)
SELECT image_path FROM public.food_entries
WHERE image_path IS NOT NULL
  AND created_at < now() - interval '90 days';
```

Then use the Supabase Storage API to delete them. This is better handled by an Edge Function since it requires the Storage API, not just SQL.

### Scaling Notes

The free tiers are generous for a personal or small-team tool:

| Service | Free Tier | When to Upgrade |
|---------|-----------|----------------|
| Supabase | 500MB DB, 1GB storage, 50k auth MAUs | >500 users or >1GB images |
| Vercel | 100GB bandwidth, 100hr function execution | >1000 daily users |
| Anthropic | Pay-per-use, no free tier | Always paid; ~$0.01–0.03 per analysis |

The biggest cost driver is Anthropic API usage. The rate limiter (`DAILY_ANALYSIS_LIMIT=15`) is your main lever. For a personal tool, set it to 10. For a multi-user product, consider tiered plans.

### Upgrading

When you push to GitHub, Vercel auto-deploys. For database changes:

1. Write a new migration file (`005_your_change.sql`)
2. Run it in Supabase SQL Editor
3. Push the code that depends on it
4. Deploy (or let Vercel auto-deploy)

Always run migrations before deploying code that depends on new schema.

## Troubleshooting

**Auth redirects to a blank page:**
→ Supabase redirect URLs don't include your production domain. Add it in Authentication > URL Configuration.

**Google sign-in shows "redirect_uri_mismatch":**
→ Your Supabase callback URL isn't in Google Cloud's authorized redirect URIs. Add `https://YOUR_PROJECT.supabase.co/auth/v1/callback`.

**"Analysis failed" on every request:**
→ Check Vercel function logs. Usually: missing `ANTHROPIC_API_KEY`, or the key is invalid, or you forgot to redeploy after adding env vars.

**Images don't upload:**
→ The `food-images` storage bucket doesn't exist, or the RLS policy on `storage.objects` wasn't created. Re-run migration 001.

**"Daily limit reached" immediately:**
→ The `api_usage` table doesn't exist. Run migration 002.

**Notion "Connect" button does nothing:**
→ `NOTION_CLIENT_ID` isn't set. Check Vercel env vars and redeploy.

**Notion callback shows "invalid_state":**
→ The `oauth_states` table doesn't exist. Run migration 004. Or the state expired (>10 min between clicking Connect and completing the OAuth flow).

**Service worker serves stale content after deploy:**
→ Increment the `CACHE_NAME` in `public/sw.js` (e.g., `nutrilog-v2`). The new SW will activate and clear old caches.
