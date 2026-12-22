# Deploying to Cloudflare (Workers, not Pages)

1. Supabase SQL Editor: run the `alter table ... enable row level security` lines at the end of `supabase/schema.sql`.
2. Push this code to GitHub.
3. Cloudflare dashboard > Workers & Pages > Create > import the repository.
   - Project name: `curioventors-web` (must match `name` in wrangler.jsonc)
   - Build command: `npm run build:cf`
   - Deploy command: `npx wrangler deploy`
4. Build variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_RAZORPAY_KEY_ID
5. Runtime variables and secrets: the NEXT_PUBLIC_SUPABASE_URL and ANON_KEY again, plus SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET (16+ characters), RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
6. In Supabase Auth > URL Configuration, add the new site URL and `<url>/auth/callback`.

Netlify: no change to your settings (`npm run build`).
