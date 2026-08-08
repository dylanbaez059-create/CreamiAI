# Security Policy

## Reporting A Vulnerability

Do not open a public issue for a suspected vulnerability or exposed credential.

Use GitHub's private vulnerability reporting flow from the repository's **Security** tab. Include the affected component, reproduction steps, impact, and any suggested mitigation. Avoid accessing data that does not belong to you while testing.

## Supported Version

Security fixes target the latest revision on the default branch.

## Secrets And Payments

CreamiAI clients must never contain OpenAI, NVIDIA, Supabase service-role, RevenueCat webhook, store-signing, or staff-administration secrets. Subscription access must be granted only after store and server verification. CreamiAI does not collect or store payment-card numbers.
