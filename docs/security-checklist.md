# CreamiAI Security Checklist

## Secrets

- Store `OPENAI_API_KEY` only as a Supabase Edge Function secret.
- Never paste production API keys into chat, commits, screenshots, analytics, or app config.
- Keep RevenueCat public SDK keys in Expo config only after product setup is complete.
- Store RevenueCat webhook authorization tokens and HMAC signing secrets only as Supabase Edge Function secrets.
- Store `MODERATION_ADMIN_TOKEN` only as a Supabase Edge Function secret; never put it in Expo public config or the mobile app.
- Store `PREMIUM_ADMIN_TOKEN` only as a Supabase Edge Function secret and rotate it independently from moderation access.
- Keep complimentary Premium grants in `profiles.premium` with `premium_source=complimentary`; never hardcode an owner email, user ID, or device bypass in the client.
- Apply `202607190001_secure_profile_entitlements.sql` so authenticated users cannot update Premium columns on their own profile.
- Use Apple and Google in-app purchase checkout through RevenueCat. Do not collect, transmit, log, or store payment card numbers in CreamiAI.

## Edge Functions

- Accept only `POST` and `OPTIONS`.
- Validate JSON bodies before calling AI services.
- Enforce request size limits for prompts, pasted recipe text, source URLs, and ingredient arrays.
- Do not return raw model output to clients when JSON parsing fails.
- Require pasted recipe text for social/video links unless an official permitted API integration is implemented.
- Keep CORS restricted to production app origins before launch.
- Verify RevenueCat webhooks with the configured authorization header and `X-RevenueCat-Webhook-Signature` HMAC before storing subscription events or changing Premium state.
- Require constant-time bearer-token verification for moderation operations, return no-store responses, and restrict browser CORS to the configured staff-tool origin.

## Mobile App

- Smart Fridge scans are Premium-only at $8/month.
- Camera is used only inside scanner flows.
- Do not persist raw camera frames by default.
- Route production OCR, barcode, and image-recognition work through the Smart Scanner proxy, not directly from the client.
- Enforce Smart Scanner image size limits and avoid logging image payloads or raw label text.
- Show confidence, source, nutrition estimate status, allergens, and expiration cues before saving scan results.
- Keep account deletion, privacy export, and offline sync queue flows available from Settings.

## Analytics

- Do not send prompts, pasted text, source URLs, barcodes, labels, images, emails, or names.
- Track only bounded metadata such as counts, provider labels, confidence scores, and status flags.

## Release Gates

- Run `npm run validate`, `npm run audit:security`, `npm run audit:features`, `npm run audit:recipes`, `npm run audit:qa`, `npm test`.
- Run a source scan for `sk-`, `sk-proj`, mojibake, and accidental secret strings.
- Test purchase, restore, cancellation, expired entitlement, and free-trial conversion in RevenueCat sandbox.
- Test RevenueCat webhook replay, bad authorization header, bad HMAC signature, refund cancellation, and expiration cases.
- Test Supabase RLS using a real hosted project and separate test accounts.
- Test moderation listing and status updates with valid authorization, invalid authorization, oversized bodies, invalid IDs, and missing reports.
