# Google Play Data Safety Worksheet

Prepared from the current CreamiAI production code and privacy controls. The account owner must confirm these answers against the exact submitted build before completing Play Console's declaration.

## Data Collection Summary

| Data Type | Collected | Shared | Purpose | Required |
| --- | --- | --- | --- | --- |
| Name | Yes, if user signs in or saves a profile | Supabase | Account management, personalization | Optional unless using cloud account |
| Email address | Yes, if user signs in | Supabase | Authentication, account recovery, support | Optional unless using cloud account |
| User IDs | Yes | Supabase, RevenueCat | Account sync, entitlement checks | Optional unless using cloud or Premium |
| Purchase history / subscription status | Yes | RevenueCat, Google Play, Apple | Premium entitlement, support, fraud prevention | Required for Premium |
| Photos / camera frames | Only when user scans | AI/OCR backend | Smart Fridge ingredient, nutrition label, barcode analysis | Optional |
| App interactions | Yes, bounded metadata only | Analytics backend when configured | Reliability, feature usage, product quality | Optional |
| User-generated content | Yes, when submitting recipes/comments/reports | Supabase | Community features and moderation | Optional |
| Health and fitness info | Macro goals and nutrition preferences only | AI backend when generating recipes | Recipe recommendations and macro planning | Optional |
| Approximate location | No | No | Not used | No |
| Contacts | No | No | Not used | No |
| Financial info / payment card | No | No | CreamiAI does not collect card numbers | No |

## Security Practices

- Data is encrypted in transit.
- Users can request account deletion from Settings through the authenticated `delete-account` Supabase Edge Function.
- Raw prompts, labels, source URLs, barcodes, images, names, and emails are excluded from analytics events.
- Raw camera frames are not persisted by default.
- Production AI calls run through server-side Supabase Edge Functions.
- OpenAI keys, Supabase service-role keys, and RevenueCat webhook secrets are server-only.

## Data Deletion

The production `delete-account` Edge Function should delete or anonymize:

- `profiles`
- `saved_recipes`
- `recipe_comments`
- `content_reports`
- `recipe_ratings`
- `follows`
- `fridge_items`
- `grocery_items`
- `ai_generations`
- local cached Premium entitlement state

## Premium Disclosure

Smart Fridge AI scans are Premium-only at `$8/month`. Purchases are processed by Google Play or Apple through RevenueCat. CreamiAI receives entitlement state and transaction identifiers, not payment card numbers.

## Notes For Review

- Scanner results and nutrition are estimates; users must review before saving.
- CreamiAI is not medical, allergy, or dietetic advice.
- Recipes are intended for Ninja Creami-style preparation and include freeze, spin, re-spin, and Mix-In guidance.
