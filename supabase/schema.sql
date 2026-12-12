-- Sinchi.shop Supabase PostgreSQL Schema
-- Run this SQL once in your Supabase Project SQL Editor (Project ID: dnctrwgskpwearzwfwbp)

create table if not exists public.products (
  id text primary key,
  sku_id text not null,
  name text not null,
  brand text not null default 'Sinchi Global',
  category text not null,
  subcategory text not null default 'General',
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  video_url text,
  mrp numeric not null default 0,
  selling_price numeric not null default 0,
  purchase_price numeric not null default 0,
  discount_percent numeric not null default 0,
  gst_rate numeric not null default 18,
  hsn_code text not null default '999999',
  stock_quantity integer not null default 0,
  low_stock_threshold integer not null default 10,
  weight_grams numeric not null default 500,
  dimensions_cm text not null default '20 x 15 x 10',
  colors jsonb not null default '["Standard"]'::jsonb,
  sizes jsonb not null default '["Standard"]'::jsonb,
  supplier_id text not null default 'SUP-04',
  supplier_name text not null default 'Sinchi Global Enterprises',
  warranty text not null default '6 Months Warranty',
  return_policy text not null default '7 Days Easy Replacement',
  status text not null default 'active',
  badge text,
  featured boolean not null default false,
  rating numeric not null default 4.7,
  review_count integer not null default 0,
  reviews jsonb not null default '[]'::jsonb,
  marketplaces jsonb not null default '["Sinchi.shop","Amazon","Flipkart"]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_sku_id on public.products (sku_id);
create index if not exists idx_products_created_at on public.products (created_at desc);

create table if not exists public.orders (
  order_id text primary key,
  customer_id text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null default '',
  delivery_address jsonb not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  discount_amount numeric not null default 0,
  coupon_code text,
  shipping_charge numeric not null default 0,
  gst_amount numeric not null default 0,
  total_amount numeric not null default 0,
  payment_method text not null,
  payment_status text not null,
  transaction_id text not null default '',
  advance_paid_amount numeric,
  cod_remaining_amount numeric,
  razorpay_order_id text,
  razorpay_payment_id text,
  order_source text not null default 'Sinchi.shop',
  shipping_partner text not null default 'Shiprocket Priority (Delhivery)',
  awb_number text not null default '',
  expected_delivery_date text not null default '',
  status text not null default 'Pending',
  timeline jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_awb on public.orders (awb_number);
create index if not exists idx_orders_customer_email on public.orders (customer_email);

create table if not exists public.customers (
  id text primary key,
  name text not null,
  email text not null unique,
  phone text not null default '',
  auth_provider text,
  google_sub text,
  avatar_url text,
  password_hash text,
  email_verified boolean not null default false,
  phone_verified boolean not null default false,
  addresses jsonb not null default '[]'::jsonb,
  wishlist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists public.returns (
  return_id text primary key,
  order_id text not null,
  sku_id text not null,
  product_name text not null,
  customer_name text not null,
  reason text not null,
  type text not null,
  request_date text not null,
  pickup_status text not null default 'Scheduled',
  approval_status text not null default 'Pending',
  replacement_status text not null default 'Not Requested',
  refund_amount numeric not null default 0,
  refund_transaction_id text,
  customer_images jsonb not null default '[]'::jsonb
);

create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  contact_person text not null,
  phone text not null,
  email text not null,
  city text not null,
  gstin text not null,
  categories_supplied jsonb not null default '[]'::jsonb,
  total_purchase_value numeric not null default 0,
  last_order_date text not null default ''
);

create table if not exists public.purchase_orders (
  po_id text primary key,
  supplier_id text not null,
  supplier_name text not null,
  sku_id text not null,
  product_name text not null,
  quantity integer not null default 0,
  unit_cost numeric not null default 0,
  total_cost numeric not null default 0,
  invoice_number text not null default '',
  status text not null default 'Ordered',
  date text not null default ''
);

create table if not exists public.coupons (
  code text primary key,
  description text not null default '',
  discount_type text not null default 'percent',
  value numeric not null default 0,
  min_order_amount numeric not null default 0,
  max_discount numeric,
  active boolean not null default true,
  usage_count integer not null default 0,
  expires_at text not null default ''
);

create table if not exists public.activity_logs (
  id text primary key,
  actor text not null,
  role text not null,
  action text not null,
  target_id text not null,
  timestamp timestamptz not null default now()
);

-- Enable open API access for the Next.js server-side routes using the project publishable key.
-- For stricter production security, add SUPABASE_SERVICE_ROLE_KEY to your server env and tighten policies.
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.customers enable row level security;
alter table public.returns enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.coupons enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "Allow all products access" on public.products;
create policy "Allow all products access" on public.products for all using (true) with check (true);

drop policy if exists "Allow all orders access" on public.orders;
create policy "Allow all orders access" on public.orders for all using (true) with check (true);

drop policy if exists "Allow all customers access" on public.customers;
create policy "Allow all customers access" on public.customers for all using (true) with check (true);

drop policy if exists "Allow all returns access" on public.returns;
create policy "Allow all returns access" on public.returns for all using (true) with check (true);

drop policy if exists "Allow all suppliers access" on public.suppliers;
create policy "Allow all suppliers access" on public.suppliers for all using (true) with check (true);

drop policy if exists "Allow all purchase_orders access" on public.purchase_orders;
create policy "Allow all purchase_orders access" on public.purchase_orders for all using (true) with check (true);

drop policy if exists "Allow all coupons access" on public.coupons;
create policy "Allow all coupons access" on public.coupons for all using (true) with check (true);

drop policy if exists "Allow all activity_logs access" on public.activity_logs;
create policy "Allow all activity_logs access" on public.activity_logs for all using (true) with check (true);
