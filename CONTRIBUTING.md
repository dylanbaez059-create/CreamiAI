# Contributing to CreamiAI

Thanks for helping improve CreamiAI.

## Development

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add only local development values.
4. Run `npm run start` for Expo or `npm run web` for the browser build.

Before opening a pull request, run:

```bash
npm test
npm run lint
npm run validate
npm run audit:security
npm run audit:recipes
```

## Recipe Contributions

- Submit only original recipes, appropriately licensed material, or content you have explicit permission to adapt.
- Do not copy social-media captions, photography, ingredient lists, instructions, ratings, or creator identities.
- Include Ninja Creami-compatible fill, freeze, program, re-spin, Mix-In, safety, and storage guidance.
- Label nutrition as estimated and explain the calculation or ingredient-label basis.
- Do not invent ratings, saves, comments, creator identities, or verification claims.

## Security

Never commit credentials, `.env` files, access tokens, service-role keys, signing keys, webhooks, production user data, or private platform exports. Follow [`SECURITY.md`](SECURITY.md) for vulnerability reports.
