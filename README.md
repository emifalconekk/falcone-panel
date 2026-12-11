# falcone-panel

A personal training panel for one runner: running from Garmin, gym from openGym, sleep and weight, with an AI coach that explains and proposes but never invents a number.

It runs as an installable web app (PWA) on an iPhone, backed by a Cloudflare Worker and a D1 database.

## Stack

| Piece | Choice |
|---|---|
| App | React + Vite + TypeScript, installable PWA |
| API | Cloudflare Workers + Hono |
| Data | Cloudflare D1 (SQLite) |
| Calculations | `packages/core`, pure TypeScript with tests |
| AI | Claude (Anthropic SDK) with typed tools, monthly cost cap |
| CI/CD | GitHub Actions: lint, typecheck, unit and screen tests, deploy to Cloudflare |

## What it does

- **Today:** the day's run in street and treadmill versions, sent to the watch in one tap; VDOT against each goal; sleep, HRV, resting HR, Body Battery; gym day; calories.
- **Calendar:** the plan week by week; move a run and get the reason when a day breaks a rule.
- **Coach:** chat about anything, an analysis after every run, a summary every Sunday. It reads the data through tools and can't change the plan by itself.
- **Sleep and Progress:** sleep schedule and streaks; VDOT shape, predictions, Daniels paces, pace at fixed HR, weekly km, load.

Every 30 minutes a cron pulls Garmin, openGym and the forecast. Each table is copied to KV once a day.

## Personal data stays out of this repo

The plan, heart-rate zones, goals and coach context are data, not code. They live in a git-ignored `personal/` folder and are loaded with:

```bash
node scripts/seed-personal.mjs --remote
```

## Run it locally

```bash
npm ci
npm run check        # lint, typecheck, build and tests
npm run dev -w web   # the app
npm run dev -w worker
```

Secrets for `wrangler dev` go in `worker/.dev.vars` (git-ignored): `SETUP_CODE`, `WEIGHT_TOKEN`, `GARMIN_KEY`, `OPENGYM_TOKEN`, `ANTHROPIC_API_KEY`.

Requires Node 22+. All data in tests and screenshots is invented.

## License

MIT
