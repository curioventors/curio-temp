# CurioVentors — Official E-Commerce & Brand Platform

**Tagline:** Build. Learn. Innovate.

Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Node SQLite (zero-config local persistence) + PostgreSQL/Supabase migration schema, and Razorpay INR payment integration.

## Pages Included
- `/` — Home (Hero, Brand Intro, Featured Products, Workshop Showcase, Animated Achievements, Why CurioVentors, Final CTA)
- `/products` — Store with search, category filter, INR price slider, sorting
- `/products/[slug]` — Product Details (gallery, specs, what's in the box, quantity selector, related products)
- `/cart` — Shopping Cart
- `/checkout` — Checkout (Indian address/PIN/phone validation, Razorpay/UPI & COD)
- `/order-confirmation` — Order Confirmation & Payment Status
- `/orders` — Order History & Tracking
- `/workshops` — Workshops + School/College Collaboration Enquiry Form
- `/gallery` — Masonry Workshop Gallery with Event Filtering & Lightbox
- `/about` — About Us (Story, Mission, Vision, Philosophy, Journey, Achievements)
- `/contact` — Contact Us + Institution Collaboration Enquiry + WhatsApp/Instagram
- `/admin` (`/admin/login`) — Role-protected Admin Dashboard

## Quick Start (Local)
1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies & start dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Visit `http://localhost:3000` (and `/admin/login` for the Admin Dashboard).

## Required Credentials for Production
- **Admin Auth:** Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`), and `ADMIN_SESSION_SECRET` (16+ characters).
- **Razorpay (UPI / Cards / Netbanking in INR):** Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID`. Until configured, online orders are safely recorded as `pending_gateway` and are never marked paid without HMAC-SHA256 verification.
- **Supabase (PostgreSQL + Storage):** Run `supabase/schema.sql` in your Supabase SQL Editor and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. When omitted locally, uploads use `public/uploads/` and data persists in `./data/curioventors.db`.
