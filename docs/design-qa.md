# CreamiAI Design QA

CreamiAI should feel premium, calm, and trustworthy. The interface must make nutrition, AI, scanner, and subscription features feel credible rather than experimental.

## Required UI Signals

- Use clear hierarchy with `SectionHeader` for major content groups.
- Use `TrustBadge` for claims users need confidence in, such as macro estimates, offline availability, privacy, safety notes, and cloud-sync status.
- Use `ProgressBar` for macro and progress states instead of text-only counters.
- Keep cards visually purposeful: recipe cards, tools, modals, and repeated items only.
- Keep primary navigation obvious: bottom tabs should include short labels, not icon-only mystery navigation.
- Avoid encoding artifacts, awkward punctuation, clipped text, and cramped action buttons.
- Keep text scale controlled by the app accessibility setting, not by viewport width.
- Keep letter spacing at zero or positive values; no negative tracking.
- Keep reusable colors in `src/theme/tokens.ts`; one-off raw colors should be rare and justified by image/brand treatment.
- Keep launch/loading states branded and calm; avoid blank white or black startup gaps after the native splash.

## Screens To Review Before Release

- Onboarding first launch
- Home recommendation and trending recipes
- Discover search, community, and link import
- Recipe Detail, Cooking Mode, ratings, comments
- AI Create generation states and fallback states
- Smart Fridge permission denied, permission granted, each scan mode
- Grocery checked and unchecked states
- Profile, Planner, Settings, Premium, Widgets/Watch preview
- Light mode and dark mode
- Large text enabled
- Reduced motion enabled

## Trust Checks

- Every AI or scanner result should communicate confidence, source, or review status.
- Settings should expose service readiness clearly enough that testers know whether AI, sync, purchases, imports, and local AI are live or in preview.
- Any estimated nutrition should be labeled as an estimate unless sourced from a verified label.
- Nutrition label and barcode scans should expose confidence, allergens, and expiration status before saving.
- Paywall copy should be specific about what Premium unlocks.
- Empty states should guide the next useful action.
- Camera and AI flows should avoid implying unauthorized platform scraping or hidden data collection.
