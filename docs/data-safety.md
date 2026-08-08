# Data Safety Notes

## Data Categories

| Category | Purpose | Optional | Shared With |
| --- | --- | --- | --- |
| Email/name | Authentication and profile | Required for cloud account | Supabase auth |
| Camera/scan content | Ingredient, barcode, nutrition recognition | Optional | AI/OCR backend when scanner is used |
| Nutrition goals | Recipe recommendations and macro planner | Optional | AI backend when generating recipes |
| Recipe activity | Favorites, ratings, comments, saved recipes, content reports | Optional | Supabase when cloud sync is enabled |
| Purchase state | Premium entitlement | Optional | RevenueCat, Apple, Google |
| Notifications | Freeze, grocery, expiration reminders | Optional | Expo/device notification services |

## Minimization Rules

- Do not bundle private API keys in the app.
- Do not store raw camera frames by default.
- Store only structured scan results unless the user explicitly saves an image.
- Keep AI prompts focused on recipe context, ingredients, and macro goals.
- Avoid direct personal identifiers in analytics events.
- Smart Fridge scan access is Premium-only at $8/month; purchase state should be used only for entitlement checks and support.

## Account Deletion

Production backend exposes a `delete-account` Supabase Edge Function that removes or anonymizes:

- `profiles`
- `saved_recipes`
- `recipe_comments`
- `content_reports`
- `recipe_ratings`
- `follows`
- `fridge_items`
- `grocery_items`
- `ai_generations`

The app includes local privacy controls for export previews and deletion requests. When cloud sync is unavailable, deletion requests are placed in the local sync queue instead of being silently dropped.

## Offline Sync Queue

Cloud-bound actions should enqueue locally when Supabase is unavailable or a sync request fails. The queue is intended for saved recipes, grocery items, fridge items, AI generation history, comments, ratings, content reports, and account deletion requests.

## Retention

Suggested default retention:

- Grocery items: until deleted or checked off and cleaned up
- AI generation history: user-controlled, default retained for history
- Scanner outputs: retained only as fridge inventory or imported nutrition
- Support logs: 30 to 90 days
