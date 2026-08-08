# CreamiAI Official Launch Plan

This is the practical path from the current local build to phone testing and store launch.

For detailed device steps, use `docs/phone-testing-guide.md`.
For the full external-service proof list, use `docs/production-readiness-matrix.md`.
For a machine-checkable setup template, use `docs/production-setup-template.json`.

## 1. Preview On Computer

Live hosted preview:

```text
https://creamiai-preview.vercel.app/
```

The static UI preview can be opened in a browser:

```text
http://127.0.0.1:4174/docs/ui-preview.html
```

This preview is for visual review only. The real app is the Expo React Native app.

## 2. Preview On Phone

While your phone is on the same Wi-Fi as this computer, open:

```text
http://YOUR_LAN_IP:4174/docs/ui-preview.html
```

If that IP changes, run `ipconfig` and use the Wi-Fi IPv4 address with port `4174`.

## 3. Run The Real App On A Phone

1. Install Expo Go or create a development build.
2. Make sure the computer and phone are on the same Wi-Fi.
3. Start Expo from the project folder:

```bash
npx expo start --lan
```

4. Scan the QR code with Expo Go or open the development build.

Shortcut:

```bash
npm run start:phone
```

If Expo cannot reach `api.expo.dev`, network access or firewall rules are blocking startup.

## 4. Configure Backend

1. Create a Supabase project.
2. Apply every SQL file in `supabase/migrations` in filename order, including the entitlement and recipe provenance hardening migrations.
3. Deploy functions:

```bash
supabase functions deploy ai-recipe
supabase functions deploy import-recipe-link
supabase functions deploy smart-scanner
supabase functions deploy revenuecat-webhook
supabase functions deploy delete-account
supabase functions deploy moderation-admin
supabase functions deploy premium-admin
```

4. Store at least one AI provider key only as a server secret. NVIDIA can be selected for lower-cost prototyping without changing the mobile app:

```bash
supabase secrets set OPENAI_API_KEY=YOUR_FRESH_SERVER_SIDE_KEY
supabase secrets set NVIDIA_API_KEY=YOUR_NVIDIA_SERVER_SIDE_KEY
supabase secrets set AI_PROVIDER=nvidia
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

Only one provider key is required. With `AI_PROVIDER=auto`, NVIDIA is tried first when configured and OpenAI is the fallback. Set Expo public values for Supabase URL, anon key, AI proxy URL, import proxy URL, and Smart Scanner proxy URL.
6. Configure the Smart Scanner proxy with OCR, barcode lookup, nutrition parsing, image retention limits, and server-side logging redaction.
7. Keep `EXPO_PUBLIC_APP_ENV=production` for store builds. Production builds intentionally fail instead of using Ollama, offline recipe fallback, local scanner results, or local recipe-import fallback when a secure proxy is missing or unavailable.

After filling public values in `docs/production-setup-template.json`, preview and apply them to `app.json`:

```bash
npm run config:production:dry-run
npm run config:production:apply
```

The apply script only writes public mobile config. Server secrets stay in Supabase, RevenueCat, Apple, Google, or EAS.

## 5. Configure Premium

1. Create RevenueCat products for:
   - monthly Premium at `$8/month`
   - yearly Premium at `$80/year`
2. Add entitlement `premium`.
3. Add iOS and Android public SDK keys to Expo config.
4. Configure the RevenueCat webhook URL:

```text
https://YOUR_PROJECT.supabase.co/functions/v1/revenuecat-webhook
```

5. Set a random authorization header value and HMAC signing secret in RevenueCat, then store matching Supabase secrets:

```bash
supabase secrets set REVENUECAT_WEBHOOK_AUTHORIZATION="Bearer YOUR_RANDOM_WEBHOOK_TOKEN"
supabase secrets set REVENUECAT_WEBHOOK_SIGNING_SECRET=YOUR_REVENUECAT_HMAC_SIGNING_SECRET
```

6. Test purchase, restore, cancellation, expired subscription, renewal, refund, and free-trial conversion in sandbox. Confirm `subscription_events` records each event and `profiles.premium` changes correctly.

## 6. Configure Auth

1. Enable Apple, Google, and email magic link providers in Supabase.
2. Add redirect URLs for the Expo scheme `creamiai`.
3. Verify OAuth return, magic-link return, sign-out, cold session restore, and account deletion on devices.

## 7. Build For Testers

Use EAS after the external config is real:

```bash
npx eas build --profile preview --platform ios
npx eas build --profile preview --platform android
```

For Android APK testing:

```bash
npm run build:android:dev-apk
```

## 8. Submit For Store Review

Before submission, confirm `store/app-store-metadata.md`, `store/google-play-metadata.md`, and `store/reviewer-test-plan.md` match the live build, live pricing, permissions, and support links.
Also confirm `store/google-play-data-safety.md` and `store/subscription-products.md` match the exact Play Console, App Store Connect, and RevenueCat configuration.

Submit to internal testing first:

```bash
npx eas submit --profile production --platform android
npx eas submit --profile production --platform ios
```

Google Play requires a connected Play Console app, package name `app.creamiai.mobile`, subscription products, app signing, data safety answers, screenshots, privacy policy URL, and reviewer notes.

App Store Connect requires bundle id `app.creamiai.mobile`, app record, subscription products, screenshots, privacy nutrition answers, Sign in with Apple review setup, and reviewer notes.

## 9. Release Gate

Before store submission:

```bash
npm run typecheck
npm test
npm run validate
npm run audit:security
npm run audit:features
npm run audit:interactions
npm run audit:preview-actions
npm run audit:mobile-build
npm run audit:recipes
npm run audit:qa
npm run audit:release-blockers
npm run validate:production
npm run doctor:production
```

`npm run audit:release-blockers` and `npm run validate:production` must pass before an official launch.
`npm run doctor:production` should also pass after the external store, Supabase, RevenueCat, and device-QA items are complete.

## 10. Current Known Launch Blockers

- Apple Developer and Google Play Console accounts and app records must be connected before production store upload.
- Production Apple and Google RevenueCat apps, public SDK keys, and matching store subscription products are still required. The current Preview build uses RevenueCat Test Store configuration only.
- Apple and Google sign-in providers must be configured and verified on physical devices. Email sign-in also needs a device callback test for `creamiai://auth/callback`.
- Smart Scanner still needs a production OCR/barcode provider and physical-device camera verification.
- Purchase, restore, renewal, cancellation, expiration, refund, and trial conversion must pass in Apple and Google sandbox environments.
- Store screenshots, accessibility checks, performance checks, and the complete real-device QA matrix are still required.
- The privacy policy and terms remain drafts and need qualified legal review before public store submission.
