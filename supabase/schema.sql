-- =============================================================================
-- CURIOVENTORS POSTGRESQL / SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor when migrating from local SQLite to Supabase.
-- =============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category_slug text not null references public.categories(slug) on update cascade,
  short_description text not null,
  description text not null,
  price_inr integer not null check (price_inr >= 0),
  stock integer not null default 0 check (stock >= 0),
  is_sample_data boolean not null default true,
  featured boolean not null default false,
  images_json jsonb not null default '[]'::jsonb,
  specs_json jsonb not null default '[]'::jsonb,
  in_the_box_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workshops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  description text not null,
  skills_json jsonb not null default '[]'::jsonb,
  duration text not null,
  age_group text not null,
  banner_url text,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text not null default '',
  event_category text not null,
  image_url text,
  is_placeholder boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  email text not null,
  address text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  payment_method text not null check (payment_method in ('razorpay_upi', 'cod')),
  payment_status text not null check (payment_status in ('pending_gateway', 'awaiting_verification', 'paid', 'cod_pending', 'failed')),
  order_status text not null check (order_status in ('placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  subtotal_inr integer not null,
  shipping_inr integer not null,
  total_inr integer not null,
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  items_json jsonb not null default '[]'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('contact', 'workshop')),
  institution_name text not null default '',
  contact_person text not null,
  email text not null,
  phone text not null,
  workshop_interest text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value_json jsonb not null,
  updated_at timestamptz not null default now()
);

-- Create Supabase Storage buckets for product images and workshop gallery:
insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('workshop-gallery', 'workshop-gallery', true)
on conflict (id) do nothing;

-- Row Level Security: blocks the public anon key from reading or writing these tables.
-- The website's server uses the service role key, which is not affected.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.workshops enable row level security;
alter table public.gallery_items enable row level security;
alter table public.orders enable row level security;
alter table public.enquiries enable row level security;
alter table public.site_settings enable row level security;

-- Let the website's server (service role) use the tables.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
