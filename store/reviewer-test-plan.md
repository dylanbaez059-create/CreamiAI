# CreamiAI Reviewer Test Plan

## Review Build

- App name: CreamiAI
- Bundle ID / package: `app.creamiai.mobile`
- First production version target: `1.0.0`
- Current build version: `1.0.0`
- Platforms: iOS and Android
- Test account: create with email magic link. Apple and Google sign-in remain disabled until their store credentials are available.

## Reviewer Flow

1. Launch the app and complete onboarding.
2. Choose a goal such as Maintenance, Cutting, or Muscle gain.
3. Open Home and review recommendation lanes, recently viewed recipes, quick recipes, highest protein, lowest calories, and community favorites.
4. Open Discover and search examples:
   - `chocolate under 300 calories`
   - `50g protein`
   - `strawberries`
   - `Oreo`
5. Open a recipe and verify:
   - nutrition
   - ingredients
   - Ninja Creami freeze/spin/re-spin/Mix-In steps
   - save/favorite/offline controls
   - warnings and substitutions
6. Open Create and generate a recipe after backend AI proxy is configured.
7. Open Smart Fridge and confirm the feature is locked behind Premium at $8/month.
8. Purchase or restore Premium through sandbox RevenueCat/Google Play/App Store accounts.
9. Confirm Smart Fridge unlocks without restarting the app.
10. Scan an ingredient, label, or barcode, review confidence/warnings, then save it to inventory.
11. Open Grocery and confirm owned Smart Fridge ingredients are removed from generated lists.
12. Open Profile and verify favorites, offline saves, spin history, editable planner, goals, subscription card, and settings.
13. Open Settings and verify account, privacy export/delete request, service readiness, and local AI fallback status.
14. With a disposable reviewer account, request account deletion and confirm the app clears local private data after the backend responds.

## Production Service Requirements

The following must be configured before external review:

- Supabase URL and anon key
- Supabase auth providers and redirect URLs
- `ai-recipe`, `import-recipe-link`, `smart-scanner`, and `revenuecat-webhook` Edge Functions
- `delete-account` Edge Function
- Server-only fresh `OPENAI_API_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- RevenueCat public SDK keys
- RevenueCat Premium entitlement named `premium`
- RevenueCat webhook authorization header and HMAC signing secret
- Google Play and App Store subscription products
- EAS project ID and updates URL

## Reviewer Notes

- CreamiAI does not collect payment cards. Purchases are handled by Google Play, Apple, and RevenueCat.
- Smart Fridge AI scans are Premium-only and cost $8/month.
- Every recipe must be compatible with a Ninja Creami pint workflow.
- Nutrition and scanner outputs are estimates and must be reviewed by the user before saving.
- Social/video links are not scraped without permission; users may paste recipe text when direct extraction is not technically or legally available.
- Raw camera frames are used for scanner analysis and are not stored by default.
