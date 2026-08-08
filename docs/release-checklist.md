# CreamiAI Release Checklist

## App Store Readiness

- Run `npm run validate`, `npm run lint`, `npm run audit:security`, `npm run audit:features`, `npm run typecheck`, and `npm test`.
- Run `npm run audit:interactions`, `npm run audit:preview-actions`, `npm run audit:mobile-build`, `npm run audit:store-assets`, `npm run audit:hosting`, `npm run audit:qa`, and review `docs/qa-manifest.json` before declaring release readiness.
- Review `docs/analytics-kpis.md` and confirm analytics events do not include prompts, scanned labels, barcode values, or personal identifiers.
- Configure final bundle identifiers in `app.json`.
- Add production icon, splash, screenshots, and store metadata.
- Confirm `store/app-store-metadata.md`, `store/google-play-metadata.md`, and `store/reviewer-test-plan.md` are final and match live pricing, permissions, and subscription terms.
- Confirm `store/google-play-data-safety.md` and `store/subscription-products.md` match Play Console, App Store Connect, and RevenueCat.
- Confirm `app.json` includes iOS `buildNumber` and Android `versionCode`.
- Verify the editable planner, plan-to-grocery merge, machine sizing, spin log, and texture rescue on Android and Windows.
- Verify camera permission copy on iOS and Android.
- Run iOS and Android builds through EAS or local native builds.
- Run EAS submit dry-run/review checks for Google Play internal testing and App Store Connect after developer accounts are connected.
- Test onboarding, auth, recipe browsing, recipe detail, AI generation, Smart Fridge, Grocery, Discover, Community, Planner, Settings, and Profile on real devices.
- Confirm opening recipes updates Home's continue/recently viewed sections and Profile's recipe history without requiring cloud sync.
- Confirm recipe bookmark save/remove works offline and Profile's saved recipe list updates after navigating away and back.
- Confirm recipe favorite/unfavorite updates Profile favorites and recipe sharing opens the native share sheet.
- Confirm imported recipe links save as normal recipes, open in Recipe Detail, show source notes, and appear in Profile imported recipes.
- Confirm social/video imports require user-supplied recipe text plus explicit permission confirmation and never create a placeholder recipe when the secure import service is unavailable.
- Confirm the Sources tab opens the original TikTok, Instagram, YouTube, Facebook, X, Reddit, and Pinterest destinations without copying platform content into CreamiAI.
- Confirm generated recipes appear in Profile's AI history, remain available after app restart, and queue cloud sync without logging raw prompts to analytics.

## Backend Readiness

- Apply Supabase migrations.
- Confirm `202607190003_social_recipe_sources.sql` stores only source leads and attribution with `active_for_import=false` until rights are approved.
- Configure RLS policies in the hosted Supabase project.
- Deploy `ai-recipe`, `import-recipe-link`, `smart-scanner`, `revenuecat-webhook`, `delete-account`, `moderation-admin`, and `premium-admin` Edge Functions.
- Deploy `smart-scanner` Edge Function for OCR, barcode, and nutrition parsing.
- Store a fresh OpenAI key only as a server secret.
- Configure Supabase auth providers and redirect URLs for Apple, Google, and email magic links.
- Confirm `AuthSessionProvider` correctly resolves local-only, signed-out, and cloud-session states after cold launch, OAuth return, magic-link return, refresh, and sign-out.
- Confirm `delete-account` Edge Function deletes the authenticated Supabase user, clears private user rows, anonymizes user-created recipes, and the app clears local private data.
- Confirm Settings shows AI, recipe import, cloud sync, purchases, and local Ollama service status accurately.
- Confirm Profile and Settings account cards clearly label local-only mode versus cloud sync without exposing raw user identifiers.
- Confirm Smart Fridge scan is locked behind Premium and clearly priced at $8/month before scan access.

## Monetization

- Create RevenueCat project.
- Configure Apple and Google products for monthly, yearly, and trial offers.
- Add entitlement named `premium`.
- Confirm `src/domain/subscription.ts` price labels match App Store, Play Store, and RevenueCat product pricing.
- Test purchase, restore, cancellation, expired subscription, and free-trial conversion states.
- Confirm successful purchase and restore update cached entitlement state and unlock Smart Fridge and AI generation without restarting the app.
- Confirm cold launch refreshes RevenueCat customer info, preserves paid unlocks, and falls back to the cached entitlement when offline.
- Confirm live RevenueCat customer-info updates unlock or lock Premium while the app is open without forcing a restart.
- Confirm RevenueCat webhook requests require authorization plus HMAC signature verification, store `subscription_events`, and update `profiles.premium` and `premium_expires_at`.
- Confirm signed-in app sessions read the cloud profile so server-side Premium changes appear after account refresh.
- Confirm monthly and yearly checkout open through Apple/Google in-app purchases via RevenueCat; do not collect or store card numbers in CreamiAI.
- Confirm store product IDs are `creamiai_premium_monthly` and `creamiai_premium_yearly` in Google Play, App Store Connect, RevenueCat, and app code.
- Confirm Premium checkout buttons animate smoothly, respect reduced motion, and provide haptic feedback only when haptics are enabled.

## AI And Scanner QA

- Verify AI recipe JSON schema handling for high-protein, low-calorie, keto, vegan, kids, bulking, and cutting prompts.
- Confirm AI generation uses saved Smart Fridge ingredients when present and places missing ingredients only in the shopping list.
- Confirm every recipe can be completed in a Ninja Creami and includes step-by-step freeze, spin, re-spin, and mix-in guidance where applicable.
- Validate nutrition estimates against known labels before showing high-confidence labels.
- Test camera permission denial, low light, blurry labels, partial barcodes, and missing ingredients.
- Confirm nutrition label and barcode results show confidence, allergen warnings, expiration guidance, and estimate status.
- Confirm Smart Fridge captures a camera frame and sends only the bounded scanner payload to the Smart Scanner function.
- Confirm production Smart Scanner rejects oversized images and normalizes scanner output before the app saves anything.
- Confirm reviewed scanner results save to Smart Fridge inventory and hide matching ingredients from Grocery Mode.
- Confirm imported links use user-provided text or permitted sources only.
- Confirm user recipe submissions enter pending review and show moderation cues before community publishing.
- Confirm recipe and community post reporting creates `content_reports` records or queues safely offline, and moderation can review open reports before surfaced content affects recommendations.
- Set a long random `MODERATION_ADMIN_TOKEN`, keep it outside the app bundle, and verify authorized staff can list, review, resolve, and dismiss reports through `moderation-admin` while unauthorized requests receive `401`.
- Set a separate long random `PREMIUM_ADMIN_TOKEN`, keep it outside the app bundle, and use `premium-admin` only from a trusted staff environment to grant the owner's complimentary entitlement.
- Verify an authenticated free account receives `premium_required` from `ai-recipe`, while a paid or complimentary server-side Premium account can generate.
- Confirm the Ninja Test Kitchen source remains link-only and inactive for full import until written licensing or partner permission is recorded.

## Accessibility And Trust

- Test dynamic type, large text mode, screen reader labels, reduced motion, and contrast in light and dark modes.
- Verify no API keys or direct personal identifiers are logged.
- Confirm offline saved recipes load without network.
- Confirm privacy export preview, local deletion request, and offline sync queue behavior.
- Confirm notifications can be disabled and that expiration reminders are clear.
- Review `docs/privacy-policy-draft.md`, `docs/terms-of-service-draft.md`, `docs/data-safety.md`, and `docs/support.md` with legal and support owners before publication.
- Review `docs/security-checklist.md` and confirm Edge Function validation, secret handling, analytics sanitization, and paid scanner access before publication.
- Follow `docs/official-launch-plan.md` for phone testing, backend setup, premium setup, EAS builds, and store launch gating.
- Confirm the hosted preview at `https://creamiai-preview.vercel.app/` loads after any UI preview change.
- Confirm visible app buttons, preview buttons, tabs, and empty-state actions respond before store review.
