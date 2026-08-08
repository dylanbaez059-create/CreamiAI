# CreamiAI

CreamiAI is an open-source Expo and React Native companion for Ninja Creami owners. It combines a searchable original recipe catalog, detailed freeze and spin instructions, AI recipe generation, Smart Fridge scanning, grocery planning, macro tracking, offline saves, and Android and Windows experiences.

## Live App

Use the hosted web application at [creamiai-preview.vercel.app](https://creamiai-preview.vercel.app/).

The web version supports browsing and local workflows. Camera scanning and secure subscription checkout require an installed mobile build and configured backend services.

## Highlights

- 33 original Ninja Creami recipes with estimated nutrition and source disclosures
- 11-stage instructions covering preparation, level freezing, machine setup, first spin, texture diagnosis, re-spin, Mix-In, serving, and storage
- Standard 16 oz and Deluxe 24 oz ingredient scaling
- Natural-language recipe and macro search
- Premium-gated AI generation and Smart Fridge scanning boundaries
- Grocery lists, planning, favorites, offline saves, spin logging, comments, and ratings
- Adaptive phone and Windows layouts with light, dark, reduced-motion, and large-text settings
- Supabase Edge Functions for OpenAI or NVIDIA model access without exposing provider keys to clients

## Run Locally

Requirements: Node.js 22.6 or newer and npm.

```bash
git clone https://github.com/dylanbaez059-create/CreamiAI.git
cd CreamiAI
npm install
copy .env.example .env.local
npm run start
```

On macOS or Linux, replace the `copy` command with `cp`.

The public recipe catalog and offline workflows run without private credentials. See [`docs/environment.md`](docs/environment.md) to configure Supabase, AI providers, RevenueCat, and optional local Ollama support.

## Useful Commands

```bash
npm run web
npm run android
npm run build:windows
npm test
npm run lint
npm run validate
npm run audit:security
```

## Architecture

- `App.tsx`: application providers, navigation, and adaptive tabs
- `src/features`: product screens grouped by workflow
- `src/services`: AI, storage, subscriptions, scanning, search, and cloud boundaries
- `src/domain`: typed recipe, nutrition, user, planning, and service models
- `src/data`: original offline recipe and collection data
- `supabase/functions`: authenticated server-side AI, scanning, imports, billing webhooks, moderation, and account administration
- `desktop`: isolated Electron packaging for Windows

## Security And Content Rules

- Never commit `.env` files, API keys, service-role keys, payment secrets, signing files, or store credentials.
- OpenAI and NVIDIA credentials belong only in Supabase secrets or another trusted server environment.
- Premium access is verified by the store and server; client state alone must never grant paid features.
- Recipe contributions must be original, licensed, or submitted with explicit permission. Do not scrape or copy creators' captions, images, ingredient lists, or instructions.
- Nutrition values are estimates and must be recalculated from exact ingredient labels when precision matters.

Please read [`SECURITY.md`](SECURITY.md) before reporting a vulnerability and [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.

## Release Status

The hosted web app is available publicly. Cloned installations need their own production service configuration. Google Play billing, physical-device QA, and trusted Windows code signing must be completed by each release operator before claiming a store-ready build. The automated release checks intentionally report these missing external requirements.

## Trademark Notice

Ninja and Ninja Creami are trademarks of SharkNinja Operating LLC. CreamiAI is an independent community project and is not affiliated with, endorsed by, or sponsored by SharkNinja.

## License

CreamiAI source code is available under the [MIT License](LICENSE).
