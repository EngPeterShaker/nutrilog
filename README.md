# 🥗 NutriLog

AI-powered diet tracker with detailed fat subtype analysis (PUFA, MUFA, omega-3/6). Describe or photograph your food, review AI-estimated macros, edit if needed, and log to your personal database with dashboards and optional Notion sync.

## Quick Start

### 1. Clone & Install

```bash
cd nutrilog
npm install
```

### 2. Set Up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_phase2_hardening.sql`
   - `supabase/migrations/003_phase3_goals.sql`
   - `supabase/migrations/004_phase4_notion.sql`
3. Go to **Settings > API** and copy your:
   - Project URL → `VITE_SUPABASE_URL`
   - `anon` public key → `VITE_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`

4. Go to **Authentication > Providers** and enable:
   - **Google OAuth** (you'll need a Google Cloud OAuth client ID)
   - **Email** (magic link is enabled by default)

5. Go to **Authentication > URL Configuration** and add:
   - Site URL: `http://localhost:3000` (dev) / your production URL
   - Redirect URLs: `http://localhost:3000`, your production URL

### 3. Set Up Environment

```bash
cp .env.example .env.local
```

Fill in the values from step 2, plus your Anthropic API key from [console.anthropic.com](https://console.anthropic.com).

### 4. Run Locally

```bash
npm run dev
```

Open http://localhost:3000

### 5. Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Then set environment variables in Vercel dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ANTHROPIC_API_KEY`
- `DAILY_ANALYSIS_LIMIT`

### 6. Generate PWA Icons (optional but recommended)

```bash
npm install sharp --save-dev
npm run generate-icons
```

This creates PNG icons for the PWA manifest and an OG image for social sharing.

**Important:** After deploying, update Supabase redirect URLs to include your Vercel domain.

## Optional: Notion Integration

### Setup (about 20 minutes)

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click **New integration**
3. Choose **Public** integration type (not internal)
4. Fill in:
   - Name: `NutriLog`
   - Redirect URI: `https://your-domain.vercel.app/api/notion/callback`
   - (For local dev, also add `http://localhost:3000/api/notion/callback`)
5. Under **Capabilities**, enable:
   - Read content
   - Insert content
6. Copy the **OAuth client ID** and **OAuth client secret**
7. Set in Vercel environment variables:
   - `NOTION_CLIENT_ID` → your client ID
   - `NOTION_CLIENT_SECRET` → your client secret
   - `NOTION_REDIRECT_URI` → `https://your-domain.vercel.app/api/notion/callback`
8. Run the `004_phase4_notion.sql` migration in Supabase SQL Editor
9. Users can now connect via Settings → Connect Notion

### How It Works

- Users click "Connect Notion" → redirected to Notion's OAuth consent screen
- After granting access, a callback endpoint exchanges the code for an access token
- The app searches for an existing "NutriLog" database or creates one automatically
- A signed, single-use state token prevents CSRF attacks during the OAuth flow
- Tokens are verified before each sync; if revoked, users see a clear reconnect prompt
- Sync pushes up to 50 entries per batch with 350ms delays (Notion rate limit: 3 req/s)

## Project Structure

```
nutrilog/
├── src/
│   ├── App.jsx              # Main app + routing
│   ├── main.jsx             # React entry point
│   ├── lib/
│   │   ├── supabase.js      # Supabase client
│   │   ├── api.js           # Serverless function wrappers
│   │   └── utils.js         # Shared utilities & constants
│   ├── hooks/
│   │   ├── useAuth.js       # Auth state management
│   │   ├── useFoodLog.js    # CRUD for food entries
│   │   └── useDailyTotals.js # Aggregated data for charts
│   ├── components/
│   │   ├── AuthGate.jsx     # Landing page + login modal
│   │   ├── Layout.jsx       # App shell with nav
│   │   ├── FoodInput.jsx    # Text + image input
│   │   ├── AnalysisReview.jsx # Editable macro breakdown
│   │   ├── Dashboard.jsx    # Daily totals, goals, fat bar
│   │   ├── GoalProgress.jsx # Progress ring + goal cards
│   │   ├── TrendsChart.jsx  # Charts + omega ratio tracking
│   │   ├── FoodEntryCard.jsx # Single entry display
│   │   ├── ExportPanel.jsx  # CSV/JSON export
│   │   ├── Settings.jsx     # Goals, Notion, data, account
│   │   ├── Toast.jsx        # Toast notification system
│   │   ├── Skeletons.jsx    # Loading skeleton placeholders
│   │   ├── OfflineBanner.jsx # Offline detection banner
│   │   ├── InstallBanner.jsx # PWA install prompt
│   │   └── LegalPages.jsx   # Privacy policy + Terms
│   └── styles/
│       └── globals.css      # Tailwind v4 + custom theme
├── api/                     # Vercel serverless functions
│   ├── _lib/
│   │   └── auth.js          # JWT validation + rate limiter
│   ├── analyze.js           # AI food analysis proxy
│   └── notion/
│       ├── connect.js       # Notion OAuth start (auth-gated, signed state)
│       ├── callback.js      # Notion OAuth callback (CSRF-validated)
│       ├── sync.js          # Push entries to Notion (token verification)
│       └── status.js        # Notion connection health check
├── public/
│   ├── favicon.svg
│   ├── manifest.json        # PWA manifest
│   ├── sw.js                # Service worker
│   ├── og-image.svg         # Social preview (generate PNG)
│   └── icons/
│       └── icon-192.svg     # PWA icon source
├── scripts/
│   └── generate-icons.js    # SVG → PNG icon generator
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_phase2_hardening.sql
│       ├── 003_phase3_goals.sql
│       └── 004_phase4_notion.sql
├── .env.example
├── package.json
├── vercel.json
└── vite.config.js
```

## Tech Stack

- **Frontend**: Vite + React + Tailwind CSS v4
- **Backend**: Vercel Serverless Functions
- **Database**: Supabase (Postgres + Auth + Storage)
- **AI**: Anthropic Claude API (Sonnet)
- **Charts**: Recharts
- **Optional**: Notion API for data sync
