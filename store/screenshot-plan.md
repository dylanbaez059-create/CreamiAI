# CreamiAI Store Screenshot Plan

Use real device screenshots from the production or preview EAS build. Do not use mockups that show features unavailable in that build.

## Required Screenshot Set

| Slot | Screen | Primary Message | Must Show | Review Safety |
| --- | --- | --- | --- | --- |
| 1 | Home | Your Ninja Creami day, organized | Daily recommendation, macro progress, recipe lanes | Do not imply medical or guaranteed nutrition results |
| 2 | Discover | Find Creami recipes by craving or macros | Natural language search, categories, recipe cards | Every visible recipe must be Ninja Creami-compatible |
| 3 | Recipe Detail | Step-by-step Creami instructions | Freeze, spin, re-spin, Mix-In, nutrition, save/share | Include estimated nutrition language where needed |
| 4 | AI Create | Build a recipe from goals and ingredients | Prompt field, generated recipe result, missing ingredients | Do not show raw prompts in analytics or logs |
| 5 | Smart Fridge Premium | Scan what you own for better recipes | $8/month Premium gate, camera scan entry, review-before-save copy | Must clearly show Smart Fridge is paid |
| 6 | Grocery | Buy only what is missing | Aisle sorting, owned ingredients filtered out | Avoid claiming automatic purchase or delivery |
| 7 | Profile | Your saved Creami system | Favorites, offline saves, AI history, subscription state | Payment handled by Apple/Google; no card collection |
| 8 | Settings and Privacy | Trust and control | Privacy export, account deletion, service status | Account deletion must match backend behavior |

## Device Sizes

Capture at minimum:

- iPhone 6.7 inch or current App Store required large iPhone size
- iPhone 6.5 inch if App Store Connect requests it
- Android phone, 1080p or higher
- Optional Android tablet only if tablet listing is enabled

## Visual Rules

- Use the real app, not the static web preview, for final store screenshots.
- Use production-like seeded data only: no real names, emails, barcodes, raw prompts, or private food logs.
- Keep the UI in light mode for the primary set and capture at least one dark-mode QA screenshot for internal review.
- Smart Fridge screenshot must show `$8/month` or clear Premium labeling.
- Recipe screenshots must show Ninja Creami freeze/spin/re-spin steps.
- Do not show a pasted OpenAI key, Supabase key, RevenueCat key, or any internal service URL.
- Do not show health outcome claims such as guaranteed weight loss, medical treatment, allergy safety, or exact nutrition accuracy.

## Capture Workflow

1. Run a preview or production EAS build on a real phone.
2. Complete onboarding with a test profile.
3. Use seeded recipes and test accounts only.
4. Capture each required slot.
5. Confirm the screenshots match store metadata, subscription pricing, permission use, and data safety answers.
6. Save final files outside the app bundle and upload them through App Store Connect and Google Play Console.

## Final Screenshot Approval

Before upload, confirm:

- All visible recipes are Ninja Creami-compatible.
- Smart Fridge is not presented as free.
- Premium price matches `$8/month`.
- No raw payment card details are shown or requested.
- No private user data, secrets, or internal endpoints appear.
- The app name is consistently `CreamiAI`.
- The screenshots reflect the exact build being submitted.
