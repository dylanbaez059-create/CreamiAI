# OpenAI Server Setup

Do not put `OPENAI_API_KEY` in the Expo client. Mobile builds expose bundled client configuration.

Use the Supabase Edge Function in `supabase/functions/ai-recipe` or another trusted server. Configure the secret on the server:

```bash
supabase secrets set OPENAI_API_KEY=...
supabase functions deploy ai-recipe
```

Then point the app at the deployed function:

```bash
EXPO_PUBLIC_AI_PROXY_URL=https://YOUR_PROJECT.supabase.co/functions/v1/ai-recipe
```

If a key was ever pasted into chat or committed to a repo, revoke it and create a fresh key before deploying.

`ai-recipe` requires a valid Supabase session and an active server-side Premium profile. It uses OpenAI Structured Outputs plus deterministic nutrition and Ninja Creami process validation. Keep the project key scoped to the production OpenAI project, set project spending limits, and never expose upstream provider errors to clients.

For browser development, `npm run dev:ai-proxy` reads the key from `.env.local` on the server process and accepts only approved localhost origins. The current OpenAI project must have API billing/quota before real generation will succeed.
