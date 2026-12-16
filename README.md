# DeepSense

**Every AI model, one chat.** A Poe-style AI workspace: chat with DeepSeek, GPT,
Claude, Qwen, Gemini, Llama and more from a single interface — or let **Auto**
pick the best model for each task. Build your own bots, analyze data, and
generate images, with a **live AI news feed** built in.

Built with **Next.js (App Router) · TypeScript · Tailwind CSS**.

## Features

- **Multi-model chat** (`/workspace`) — one chat, many models. Switch per message,
  or use **Auto** to route simple chat to a fast model and hard tasks to a strong
  one. Conversations and custom bots persist in your browser (no login needed).
- **Custom bots** — name a bot, pick a base model, give it a persona, and reuse it.
  Ships with Data Analyst and Image Creator presets.
- **Skills** — upload a CSV/XLSX for real statistical analysis + forecasting;
  generate images from a prompt; connect Gmail so DeepSense drafts replies.
- **Live AI News** (`/news`) — a server route (`/api/news`) aggregates public
  RSS/Atom feeds, dedupes, sorts newest-first and caches for 15 minutes.
- **One-file branding** — edit `site.config.ts` to rename and retheme nav,
  pricing and CTAs across the whole site.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Connecting models

DeepSense is bring-your-own-key and **degrades gracefully** — every skill shows a
clear "not configured" note until you add a key. Set any of these (see
`.env.example`) and the matching models light up:

- `OPENROUTER_API_KEY` — one key unlocks 300+ models (DeepSeek, GPT, Claude, Gemini, Qwen, …).
- `GROQ_API_KEY` — free, fast open models (Llama, GPT-OSS).
- `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` — direct Claude / OpenAI (+ image generation).
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Gmail drafting (read + compose only; never sends).

## Project structure

```
site.config.ts            # brand, nav, pricing — edit this first
app/
  page.tsx                # landing page (hero, skills, live news preview)
  workspace/page.tsx      # the Poe-style multi-model chat
  news/page.tsx           # AI news page (filters + auto-refresh)
  api/news/route.ts       # news aggregator endpoint (cached 15m)
  api/nova/chat/route.ts  # chat endpoint: provider routing + Auto + tools
  api/nova/status/route.ts# which providers/keys are configured
  api/nova/google/*       # Gmail OAuth (connect / callback / disconnect)
components/               # Navbar, Footer, Hero, Pricing, NewsCard
lib/
  nova/providers.ts       # model gateway (Groq/OpenRouter/OpenAI/Anthropic) + Auto routing
  nova/agent.ts           # tool-calling agent loop
  nova/tools.ts           # data analysis, image, email tools
  news-sources.ts         # the RSS feeds to aggregate
  rss.ts                  # fetch + parse + dedupe + sort
```

> Internal folder/route names keep the `nova` prefix for stability; all
> user-facing text says **DeepSense**.

## Deploy

Easiest is **Vercel**:

1. Push this folder to a Git repo.
2. Import it at https://vercel.com/new.
3. Deploy. The news feed works with no env vars; add model keys in
   **Settings → Environment Variables** and redeploy to enable chat.

Any Node host works too: `npm run build && npm run start`.
