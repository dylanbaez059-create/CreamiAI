# CreamiAI Production Readiness Matrix

This matrix separates finished app code from external production setup that must be completed before official App Store or Google Play release.

| Area | Required Production Setup | Feature Unlocked | Proof Before Launch |
| --- | --- | --- | --- |
| Expo/EAS | EAS project linked, `updates.url` set, production channel configured | Installable iOS and Android builds with OTA runtime safety | `npm run validate:production` passes and EAS production build completes |
| Supabase | Project URL and anon key added to Expo public config | Auth, profiles, cloud sync, account deletion | Sign in, cold session restore, sign out, delete account tested on phone |
| Supabase Database | `202607160001_initial_schema.sql` applied | Recipes, profiles, inventory, grocery, comments, ratings, follows, subscription state | Tables exist with RLS enabled and test user can only access owned private rows |
| AI Recipe Function | `ai-recipe` deployed with server-only fresh OpenAI key | Real AI Ninja Creami recipe generation | Phone test generates recipe with freeze, spin, re-spin, substitutions, and nutrition |
| Recipe Import Function | `import-recipe-link` deployed | Link import from permitted sources | Permitted link imports; restricted/social links follow policy-safe handling |
| Smart Scanner Function | `smart-scanner` deployed with OCR/barcode provider | Premium fridge, label, and barcode scans | Phone camera scan returns normalized result with confidence, allergens, warnings |
| RevenueCat SDK | Apple and Google public SDK keys configured | Native subscription paywall actions | Monthly/yearly/restore actions work in sandbox |
| RevenueCat Products | `creamiai_premium_monthly`, `creamiai_premium_yearly`, entitlement `premium` | $8/month Premium and yearly plan | Premium unlocks Smart Fridge after sandbox purchase |
| RevenueCat Webhook | `revenuecat-webhook` deployed with auth and HMAC secrets | Server-side subscription truth | `subscription_events` logs purchase, renewal, cancellation, expiration |
| Account Deletion | `delete-account` deployed with service role secret | Data deletion compliance | Disposable test account is deleted and local private data clears |
| Content Moderation | `moderation-admin` deployed with a server-only staff token and staffed review owner | Safe report review and recipe moderation | Unauthorized request gets `401`; staff can list reports, update status, and reject an unsafe recipe |
| App Store Connect | Bundle `app.creamiai.mobile`, subscriptions, screenshots, privacy answers | iOS distribution | TestFlight build install and subscription sandbox purchase pass |
| Google Play Console | Package `app.creamiai.mobile`, app signing, subscriptions, data safety, screenshots | Android distribution | Internal testing release install and subscription sandbox purchase pass |
| Privacy Policy | Public URL matching `docs/privacy-policy-draft.md` | Store review and user trust | Store metadata, app settings, and policy URL all agree |
| Support | Public support email or URL | Store review and user support | Store listing and in-app settings include same support contact |

## Non-Negotiable Production Rules

- Do not ship with an OpenAI key inside the app bundle.
- Do not ship with local AI fallback enabled in production.
- Do not ship with local scanner fallback enabled in production.
- Do not ship with local recipe-import fallback enabled in production.
- Do not collect or store card numbers in CreamiAI; purchases run through Apple, Google, and RevenueCat.
- Do not mark Smart Fridge as free; it is a Premium feature at `$8/month`.
- Do not publish user recipes without moderation status.
- Do not launch community surfaces without content reporting, RLS-protected report storage, and a staffed review workflow for open reports.
- Do not include recipes that are not written for Ninja Creami freeze/spin/re-spin usage.

## Current Code Status

The repository contains the app structure, native build config, store metadata drafts, Edge Functions, paid-feature gates, and validation scripts. The current production blockers are live external values and account setup, not local version number or missing build scripts.
