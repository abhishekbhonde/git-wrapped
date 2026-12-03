# Git Wrapped 2026

Spotify-Wrapped-style story of your year on GitHub: contributions, a heatmap, your longest streak, peak month and weekday, top languages and repos, and a coding "personality". It ends with a shareable card and a live visitor counter.

## How it works

- `lib/github.ts` runs one GitHub GraphQL query per user and computes the stats. Results are cached per username with `"use cache"` (hours for real results, seconds for rate-limit errors), so a viral link doesn't exhaust the API quota.
- `lib/counter.ts` keeps the counts in Redis (Upstash):
  - **visitors**: unique browsers, tracked with an httpOnly cookie
  - **views**: every page load
  - **wraps**: unique usernames unwrapped

  Without Redis it falls back to in-memory counts, which is fine for local dev only.
- `/api/card/[username]` and `/[username]/opengraph-image` render the 1200×630 share card that previews on X and LinkedIn.

## Environment

| Variable | Required | Notes |
| --- | --- | --- |
| `GITHUB_TOKEN` | yes | Any GitHub token. A fine-grained token with no extra scopes is enough for public data. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | in prod | Added automatically by the Upstash integration on Vercel. `KV_REST_API_*` names also work. |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical URL for share links. Defaults to the Vercel production URL. |

## Local dev

```bash
echo "GITHUB_TOKEN=$(gh auth token)" > .env.local
npm run dev
```

## Deploy (Vercel)

```bash
vercel link
vercel integration add upstash      # provisions Redis and adds the env vars
vercel env add GITHUB_TOKEN production
vercel --prod
```
