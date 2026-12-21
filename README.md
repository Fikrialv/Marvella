# Marvella — Pantry Triage

Code Olympics Winter 2026 — Lane 4: Freestyle

Live demo: https://marvella-alpha.vercel.app/

## Problem and solution
Households lose track of ingredients and opening dates, contributing to avoidable food waste. Marvella is a local-first pantry assistant that tracks inventory, prioritizes expiry reminders, highlights opened-state review needs and suggests recipes from available ingredients.

## Features
- 150-ingredient catalog with bilingual aliases, manual CRUD and Smart Intake preview.
- Expiry reminders and Opened-State Cliff: opened items without verified rules require manual review.
- Recipe Rescue with four original starter recipes and substitution suggestions.
- Optional Supabase authentication and explicit cloud backup/restore.
- Gemini recipe assistant through an authenticated Supabase Edge Function.
- Responsive interface and PWA offline shell.

## Run locally
Use Node.js 24 (CI version).
```sh
npm install
npm run dev
npm test
npm run build
```
For production preview: `npm exec vite -- preview`. For browser tests: `npm install --no-save @playwright/test@1.56.1`, `npx playwright install chromium`, then `npx playwright test` after building.

Core pantry features need no account or private API key. Cloud and AI require internet and a configured Supabase backend. For a self-hosted backend, apply the SQL in docs and configure the frontend Supabase URL and publishable key. Store GEMINI_API_KEY only in Edge Function secrets, never in source code.

## Architecture
React, TypeScript, Vite, localStorage, service worker, Supabase PostgreSQL/Auth/Edge Functions, Gemini. Pantry data stays local unless the user explicitly requests cloud backup or AI assistance.

## Data and limitations
See [data audit](docs/DATA_AUDIT.md). Shelf-life rules are not verified; expiry reminders are not food safety guarantees. Recipe coverage is limited. The full prototype feature set is not implemented. Gemini live inference and latest production deployment have not been independently verified.

## Testing
CI run #47 passed unit tests, production build and browser workflow: https://github.com/Fikrialv/Marvella/actions/runs/50850579813. Later changes require their own verification.

## AI disclosure
ChatGPT assisted with planning, design, code generation and editing, database migrations, testing configuration, debugging and documentation. The ingredient illustration is AI-generated. Gemini is used at runtime for optional recipe suggestions. Entrants must disclose any additional AI tools they used.

## Competition compliance
[Official brief](https://codeolympics.com/winter-2026/brief/). Entrants must independently confirm registration, repository visibility, commit-window eligibility, secret audit and acceptance of the rules before submission.
