# CreamiAI Environment

Client `.env.local` values:

```bash
EXPO_PUBLIC_OLLAMA_BASE_URL=http://localhost:11434
EXPO_PUBLIC_OLLAMA_MODEL=llama3.1
EXPO_PUBLIC_AI_PROXY_URL=https://YOUR_PROJECT.supabase.co/functions/v1/ai-recipe
EXPO_PUBLIC_RECIPE_IMPORT_PROXY_URL=https://YOUR_PROJECT.supabase.co/functions/v1/import-recipe-link
EXPO_PUBLIC_SMART_SCANNER_PROXY_URL=https://YOUR_PROJECT.supabase.co/functions/v1/smart-scanner
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
EXPO_PUBLIC_REVENUECAT_APPLE_KEY=YOUR_REVENUECAT_APPLE_KEY
EXPO_PUBLIC_REVENUECAT_GOOGLE_KEY=YOUR_REVENUECAT_GOOGLE_KEY
```

Server secrets:

```bash
supabase secrets set OPENAI_API_KEY=YOUR_FRESH_SERVER_SIDE_KEY
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
supabase secrets set REVENUECAT_WEBHOOK_AUTHORIZATION="Bearer YOUR_RANDOM_WEBHOOK_TOKEN"
supabase secrets set REVENUECAT_WEBHOOK_SIGNING_SECRET=YOUR_REVENUECAT_HMAC_SIGNING_SECRET
supabase secrets set PREMIUM_ADMIN_TOKEN=YOUR_RANDOM_STAFF_ONLY_TOKEN
supabase secrets set APP_ALLOWED_ORIGIN=https://YOUR_PUBLIC_WEB_APP
```

CreamiAI can use NVIDIA NIM for text recipe generation and permitted text imports. Keep the key server-side:

```bash
supabase secrets set NVIDIA_API_KEY=YOUR_NVIDIA_SERVER_SIDE_KEY
supabase secrets set AI_PROVIDER=nvidia
supabase secrets set NVIDIA_MODEL=meta/llama-3.3-70b-instruct
```

`AI_PROVIDER=auto` uses NVIDIA first when its key exists, then OpenAI. Use `openai` or `nvidia` to pin one provider. NVIDIA's hosted free endpoint is intended for prototyping and has limits; confirm production pricing and capacity before launch. Smart Scanner is a vision/OCR pipeline and continues to require its separately configured image-capable provider.

Never put `OPENAI_API_KEY`, `NVIDIA_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, RevenueCat secret API keys, or webhook signing secrets in Expo public env vars. Expo public variables are bundled into the client.

Deploy backend:

```bash
supabase db push
supabase functions deploy ai-recipe
supabase functions deploy import-recipe-link
supabase functions deploy smart-scanner
supabase functions deploy revenuecat-webhook
supabase functions deploy delete-account
supabase functions deploy moderation-admin
supabase functions deploy premium-admin
```

Configure `EXPO_PUBLIC_SMART_SCANNER_PROXY_URL` with the deployed `smart-scanner` function before production. Local scanner output is preview-only.

Configure RevenueCat webhooks to call:

```text
https://YOUR_PROJECT.supabase.co/functions/v1/revenuecat-webhook
```

Set the same authorization header value in RevenueCat that you stored in `REVENUECAT_WEBHOOK_AUTHORIZATION`, and enable HMAC signing with `REVENUECAT_WEBHOOK_SIGNING_SECRET`.

Local AI:

```bash
ollama pull llama3.1
ollama serve
```

Use a LAN URL for `EXPO_PUBLIC_OLLAMA_BASE_URL` when testing on a physical device.

For the local owner preview only, run `npm run config:local-preview`. It sets a development-only flag and the localhost AI proxy URL in the gitignored `.env.local`. Production builds force `EXPO_PUBLIC_APP_ENV=production`, keep `ownerPreview` false, and require server Premium.

After the owner signs in to the production app, grant complimentary Premium by calling `premium-admin` from a trusted staff environment with the owner's Supabase user UUID and `PREMIUM_ADMIN_TOKEN`. Never place that token or an owner identifier in the mobile client.
