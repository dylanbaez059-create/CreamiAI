# CreamiAI Subscription Products

Use these exact IDs across Google Play Console, App Store Connect, RevenueCat, QA notes, and support docs.

## RevenueCat Entitlement

| Field | Value |
| --- | --- |
| Entitlement ID | `premium` |
| Display name | CreamiAI Premium |
| Access | Smart Fridge scans, unlimited AI recipes, barcode scans, editable macro and meal planner, plan-to-grocery tools, cloud sync |

## Store Products

| Store | Product ID | Price | Period | RevenueCat Package |
| --- | --- | --- | --- | --- |
| Google Play | `creamiai_premium_monthly` | `$8` | Monthly | Monthly |
| Google Play | `creamiai_premium_yearly` | `$80` | Yearly | Annual |
| App Store Connect | `creamiai_premium_monthly` | `$8` | Monthly | Monthly |
| App Store Connect | `creamiai_premium_yearly` | `$80` | Yearly | Annual |

## Required Setup

1. Create products in Google Play Console and App Store Connect with the IDs above.
2. Attach both products to the RevenueCat `premium` entitlement.
3. Configure RevenueCat offerings so the current offering exposes:
   - `monthly`
   - `annual`
4. Confirm the paywall copy matches live store pricing before release.
5. Test purchase, restore, renewal, cancellation, refund, expiration, and free-trial conversion with sandbox accounts.
6. Confirm RevenueCat webhooks update `subscription_events`, `profiles.premium`, and `profiles.premium_expires_at`.

## User-Facing Disclosures

- Premium is `$8/month`.
- Yearly Premium is `$80/year`.
- Smart Fridge AI scans are Premium-only.
- Payment is handled by Apple or Google through RevenueCat.
- CreamiAI does not collect, process, or store payment card numbers.
