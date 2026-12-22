# Deploying

## Cloudflare Pages (connected to GitHub)
- Build command: `npm run build:cf`
- Output directory: `.open-next/assets`
- Every push to `main` deploys automatically.
- Add keys later under Settings > Variables and Secrets (add them as type "Secret"), then retry the deployment:
  NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_RAZORPAY_KEY_ID,
  SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
- In Supabase, run the Row Level Security lines at the end of `supabase/schema.sql`.

## Netlify
Build command: `npm run build`
