# CreamiAI Analytics And KPI Taxonomy

Analytics must be privacy-safe. Do not record raw prompts, emails, scanned images, barcode values, nutrition-label text, recipe URLs, pasted recipe text, or direct personal identifiers.

## Core Events

| Event | Purpose | Safe Properties |
| --- | --- | --- |
| `onboarding_completed` | Activation by user goal | `goal` |
| `recipe_opened` | Recipe engagement | `recipeId`, `calories`, `protein` |
| `search_performed` | Search intent usage | `queryLength`, `filter` |
| `ai_recipe_generated` | AI value delivery | `provider`, `targetProtein`, `maxCalories`, `resultProtein`, `resultCalories` |
| `scanner_mode_selected` | Scanner discovery | `mode` |
| `scanner_result_reviewed` | Scanner trust and utility | `mode`, `confidence`, `allergenCount`, `warningCount`, `source` |
| `premium_cta_tapped` | Monetization intent | `source`, `active` |
| `recipe_submitted` | Creator supply | `valid`, `issueCount`, `warningCount`, `submitted` |
| `privacy_export_requested` | Trust/control usage | `offlineRecipeCount` |
| `account_deletion_requested` | Trust/control usage | `localCleared`, `cloudRequested` |

## Product KPIs

- Activation: onboarding completion rate, first recipe open, first save, first AI generation
- AI value: generation success rate, provider mix, generated recipe macro fit
- Scanner trust: scan review rate, confidence distribution, warning/allergen frequency
- Recipe marketplace: creator submissions, pending review volume, community interactions
- Monetization: premium CTA taps, trial starts, entitlement activation, restore success
- Retention: daily recipe opens, cooking mode starts, grocery usage, weekly planner visits
- Trust: privacy export requests, deletion requests, service readiness gaps

## Guardrails

- Never store raw AI prompts in analytics.
- Never store barcode values, scanned label text, or image references in analytics.
- Use counts, categories, confidence scores, provider names, and feature state only.
- Keep analytics queue local until a production analytics backend is explicitly configured.
