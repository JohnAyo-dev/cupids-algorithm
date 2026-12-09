# Environments

| Environment | Purpose | Data | Deployed from |
|---|---|---|---|
| Development | Local work | Synthetic test data only | Any branch, local machine |
| Staging | Acceptance testing | Synthetic data only | `main` branch, automatic |
| Production | Real users | Real user data | Tagged release only |

Rules:
- Never copy production user data into development or staging.
- Each environment has its own Supabase project and its own Paystack keys.
- Public variables use the `VITE_` prefix. Secrets never do.
- Copy `.env.example` to `.env.local` for development. Never commit `.env.local`.

Secret handling:
- The Supabase service-role key, Paystack secret and AI provider key live only in server-side configuration.
- Rotate any key that appears in a commit, screenshot or chat log.
