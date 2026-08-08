# CreamiAI Phone Testing Guide

Use this guide to test the real React Native app on a phone before App Store or Google Play submission.

## Current Verified Standalone Android Build

The release-style preview APK is stored at `store/CreamiAI-1.0.0-preview.apk`. It contains the app bundle and opens CreamiAI directly; it does not require Expo Go, a development client, a QR tunnel, or a running computer.

1. Uninstall the earlier CreamiAI development-client build from the phone. This also clears its saved development state so the new build opens at CreamiAI onboarding and sign-in.
2. Scan `store/android-standalone-apk-qr.png`, or open the current EAS artifact link supplied with the build.
3. Android may ask permission to install from the browser because this APK is being sideloaded outside Google Play.
4. Install and open CreamiAI. The first screen is the CreamiAI plan and sign-in screen; pressing **Start CreamiAI** opens the app.

Verification completed for this APK:

- EAS SDK 54 standalone `preview` build finished successfully.
- Windows Defender custom scan found no threats.
- SHA-256 is recorded in `store/CreamiAI-1.0.0-preview.sha256.txt`.
- The APK contains an embedded Android bundle and no Expo development-launcher entries.

The generic Android unknown-source warning cannot be removed from a sideloaded APK. Google Play internal testing or production distribution removes the sideload workflow.

## Fast Local Phone Test

This is best for checking screens, tabs, recipe flows, settings, grocery mode, and general UI polish.

1. Install Expo Go from the App Store or Google Play.
2. Connect your phone and computer to the same Wi-Fi.
3. From this project folder, run:

```bash
npm run start:phone
```

4. Scan the QR code with Expo Go.

Notes:

- This is not a store build.
- Some native production services, especially purchases, must be tested in a development build or store sandbox build.
- AI, scanner, recipe import, Supabase auth, cloud sync, and payments need the production service values before final QA.

## If The LAN QR Fails

Android phones sometimes cannot reach a computer on the same Wi-Fi because of router isolation, VPNs, or Windows firewall rules. Use Expo tunnel mode instead:

```bash
npm run start:tunnel
```

Scan the tunnel QR with Expo Go. Tunnel mode is slower than LAN, but it is usually the fastest way to confirm the app opens on a phone.

If Expo Go opens but shows a native-module message around purchases, that is expected for store payments. RevenueCat purchases require a development build or store sandbox build. The app lazy-loads RevenueCat so Expo Go can still open the rest of the app.

## Real Android Install Test

This creates an installable Android APK for a phone.

```bash
npm run build:android:dev-apk
```

After EAS finishes, install the APK link on an Android phone.

Use this path to test:

- Camera permission and Smart Fridge capture
- Android notification permission
- Native navigation feel
- Offline saves
- Account flows with real Supabase config
- RevenueCat Android sandbox purchases after Google Play setup

## Internal Tester Builds

Use these once the live service values are configured:

```bash
npm run build:android:preview
npm run build:ios:preview
```

These create internal tester builds through EAS. They are closer to the real store experience than Expo Go.

## Production Store Build Requirements

Before official submission, these must be real:

- `EXPO_PUBLIC_APP_ENV=production`
- EAS update URL
- Supabase URL and anon key
- AI proxy URL
- Recipe import proxy URL
- Smart Scanner proxy URL
- RevenueCat Apple public SDK key
- RevenueCat Google public SDK key
- RevenueCat products: `creamiai_premium_monthly`, `creamiai_premium_yearly`
- RevenueCat entitlement: `premium`
- Supabase Edge Functions deployed:
  - `ai-recipe`
  - `import-recipe-link`
  - `smart-scanner`
  - `revenuecat-webhook`
  - `delete-account`

After those public values are entered in `docs/production-setup-template.json`, run:

```bash
npm run config:production:dry-run
npm run config:production:apply
npm run doctor:production
```

Production builds intentionally do not use local fallback AI, local preview scans, or local recipe-import placeholders. If a required backend is not configured, the app should fail clearly instead of pretending the feature worked.

## Final Phone QA Checklist

Run this on at least one Android phone and one iPhone before release.

- Install fresh app.
- Complete onboarding.
- Sign in with email.
- Sign in with Google.
- Sign in with Apple on iOS.
- Open Home, Discover, Create, Smart Fridge, Grocery, Profile, Settings.
- Open every bottom tab.
- Tap every visible primary button.
- Search for `chocolate under 300 calories`.
- Open a recipe.
- Favorite a recipe.
- Save a recipe offline.
- Share a recipe.
- Enter Cooking Mode.
- Complete cooking steps.
- Schedule a spin reminder.
- Generate an AI recipe.
- Confirm every AI result has Ninja Creami freeze, spin, re-spin, and step-by-step instructions.
- Attempt Smart Fridge scan as a free user and confirm the $8/month paywall appears.
- Start a sandbox Premium purchase.
- Restore a sandbox Premium purchase.
- Confirm Smart Fridge unlocks after Premium is active.
- Scan ingredients.
- Scan nutrition label text.
- Scan or enter a barcode.
- Save reviewed scan results to inventory.
- Confirm Grocery removes owned fridge ingredients.
- Import a permitted recipe link.
- Confirm restricted/social links are handled through the allowed import rules.
- Export privacy data.
- Delete a test account.
- Confirm account deletion removes cloud account access and clears local private data.
- Sign out and sign back in.
- Kill and reopen the app.
- Test offline saved recipes with airplane mode on.
- Confirm app text fits on small screens.
- Confirm light mode, dark mode, and automatic theme.
- Confirm no raw payment card details are collected by CreamiAI.

## Verification Commands

Before sending a build to testers:

```bash
npm test
npm run validate
npm run audit:security
npm run audit:features
npm run audit:interactions
npm run audit:preview-actions
npm run audit:mobile-build
npm run audit:hosting
npm run audit:recipes
npm run audit:qa
npm run audit:release-blockers
npm run validate:production
```

The final two commands must pass before official App Store or Google Play submission.
