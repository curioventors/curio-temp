create table if not exists public.product_views (
  id bigint generated always as identity primary key,
  product_id text not null,
  product_name text not null,
  customer_email text,
  visitor text not null,
  viewed_at timestamptz not null default now()
);
create index if not exists product_views_viewed_at on public.product_views (viewed_at desc);
alter table public.product_views enable row level security;
grant select, insert, delete on public.product_views to service_role;
