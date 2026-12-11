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

## Run it locally

```bash
npm ci
npm run check        # lint, typecheck, build and tests
npm run dev -w web   # the app
npm run dev -w worker
```

Requires Node 22+. All data in tests and screenshots is invented.

## License

MIT
