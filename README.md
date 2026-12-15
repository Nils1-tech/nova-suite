# Nova Suite

A SaaS platform starter: a marketing site + tools dashboard for organizations
and the public, with a **live, auto-updating AI news feed** built in.

Built with **Next.js (App Router) · TypeScript · Tailwind CSS**.

## Features

- **Landing page** — hero, tools grid, pricing (Public / Team / Enterprise), CTAs.
- **Tools dashboard** (`/dashboard`) — a shell listing your suite of tools with a
  workspace panel to build each one out. Public vs. org-only tools are marked.
- **Live AI News** (`/news`) — a server route (`/api/news`) aggregates public
  RSS/Atom feeds from leading AI sources, dedupes, sorts newest-first and caches
  for 15 minutes. The page has search, per-source filters and auto-refresh.
- **One-file branding** — edit `site.config.ts` to rename, retheme nav, pricing
  and CTAs across the whole site.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

> **Note on local news:** the AI news feed fetches external RSS at runtime. On a
> restricted network it falls back to placeholder content; on a normal machine
> or once deployed, real headlines load automatically.

## Project structure

```
site.config.ts        # brand, nav, pricing — edit this first
app/
  page.tsx            # landing page (+ live news preview)
  news/page.tsx       # AI news page (client, filters + auto-refresh)
  dashboard/page.tsx  # tools suite shell
  api/news/route.ts   # news aggregator endpoint (cached 15m)
components/           # Navbar, Footer, Hero, ToolsGrid, Pricing, NewsCard
lib/
  tools.ts            # your suite of tools (edit to add/remove)
  news-sources.ts     # the RSS feeds to aggregate (edit freely)
  rss.ts              # fetch + parse + dedupe + sort
  format.ts           # timeAgo helper
```

## Customizing

- **Rebrand:** edit `site.config.ts`.
- **Add/remove tools:** edit `lib/tools.ts`.
- **Change news sources:** edit `lib/news-sources.ts` (any RSS/Atom URL works).
- **Theme color:** edit the `brand` palette in `tailwind.config.ts`.

## Next steps (to go from starter to product)

1. **Auth & orgs** — add Auth.js / Clerk; gate org-only tools; add a sign-in page.
2. **Database** — Postgres (Neon/Supabase) for users, orgs, saved items.
3. **Build the tools** — replace each dashboard panel with real functionality.
4. **Billing** — Stripe for the Team/Enterprise plans in `site.config.ts`.

Placeholders for these are stubbed in `.env.example`.

## Deploy

Easiest is **Vercel**:

1. Push this folder to a Git repo.
2. Import it at https://vercel.com/new.
3. Deploy — no env vars required for the news feed to work.

Any Node host works too: `npm run build && npm run start`.
