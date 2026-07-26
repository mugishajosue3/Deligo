-- Deligo schema + RLS policies
-- Run this in the Supabase SQL Editor (Project > SQL Editor > New query).

create type role as enum ('customer', 'merchant', 'admin');
create type order_status as enum ('placed', 'confirmed', 'out_for_delivery', 'delivered');

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role role not null,
  name text not null,
  phone text
);

create table merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  address text not null
);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants (id) on delete cascade,
  name text not null,
  price_rwf integer not null check (price_rwf >= 0),
  description text,
  image_url text,
  category text not null
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles (id) on delete cascade,
  merchant_id uuid not null references merchants (id) on delete cascade,
  status order_status not null default 'placed',
  driver_name text,
  total_rwf integer not null check (total_rwf >= 0),
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  menu_item_id uuid not null references menu_items (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price_at_order integer not null check (price_at_order >= 0)
);

-- Helper: current user's role, used inside policies without recursive RLS checks.
create or replace function current_role_is(check_role role)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = check_role
  );
$$;

-- ---------- Row Level Security ----------

alter table profiles enable row level security;
alter table merchants enable row level security;
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- profiles: everyone can read their own profile; admins can read all.
-- a user can only create/update their own profile row.
create policy "profiles_select_own_or_admin"
  on profiles for select
  using (id = auth.uid() or current_role_is('admin'));

create policy "profiles_insert_own"
  on profiles for insert
  with check (id = auth.uid());

create policy "profiles_update_own"
  on profiles for update
  using (id = auth.uid());

-- a merchant needs to see the name of a customer who ordered from them
-- (e.g. on the incoming-orders dashboard).
create policy "profiles_select_customer_via_order"
  on profiles for select
  using (
    exists (
      select 1 from orders
      join merchants on merchants.id = orders.merchant_id
      where orders.customer_id = profiles.id
      and merchants.owner_id = auth.uid()
    )
  );

-- merchants: anyone (incl. anonymous browsers) can view merchant listings.
-- only the owning merchant can modify their own row; admins can do anything.
create policy "merchants_select_all"
  on merchants for select
  using (true);

create policy "merchants_insert_own"
  on merchants for insert
  with check (owner_id = auth.uid());

create policy "merchants_update_own_or_admin"
  on merchants for update
  using (owner_id = auth.uid() or current_role_is('admin'));

-- menu_items: publicly viewable (customers browse without restriction).
-- only the owning merchant (or admin) can add/edit/delete their items.
create policy "menu_items_select_all"
  on menu_items for select
  using (true);

create policy "menu_items_write_own_merchant"
  on menu_items for all
  using (
    exists (
      select 1 from merchants
      where merchants.id = menu_items.merchant_id
      and (merchants.owner_id = auth.uid() or current_role_is('admin'))
    )
  )
  with check (
    exists (
      select 1 from merchants
      where merchants.id = menu_items.merchant_id
      and (merchants.owner_id = auth.uid() or current_role_is('admin'))
    )
  );

-- orders: customers see only their own orders; merchants see only orders
-- placed at their restaurant; admins see everything.
create policy "orders_select_own"
  on orders for select
  using (
    customer_id = auth.uid()
    or current_role_is('admin')
    or exists (
      select 1 from merchants
      where merchants.id = orders.merchant_id
      and merchants.owner_id = auth.uid()
    )
  );

create policy "orders_insert_own"
  on orders for insert
  with check (customer_id = auth.uid());

-- status/driver updates: merchants can update orders at their own
-- restaurant (e.g. confirming), admins can update any order.
create policy "orders_update_merchant_or_admin"
  on orders for update
  using (
    current_role_is('admin')
    or exists (
      select 1 from merchants
      where merchants.id = orders.merchant_id
      and merchants.owner_id = auth.uid()
    )
  );

-- order_items: visible to whoever can see the parent order.
create policy "order_items_select_via_order"
  on order_items for select
  using (
    exists (
      select 1 from orders
      where orders.id = order_items.order_id
      and (
        orders.customer_id = auth.uid()
        or current_role_is('admin')
        or exists (
          select 1 from merchants
          where merchants.id = orders.merchant_id
          and merchants.owner_id = auth.uid()
        )
      )
    )
  );

create policy "order_items_insert_via_order"
  on order_items for insert
  with check (
    exists (
      select 1 from orders
      where orders.id = order_items.order_id
      and orders.customer_id = auth.uid()
    )
  );
