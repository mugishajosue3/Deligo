# Deligo

A food delivery web app for the Rwandan market (Kigali). This is a homework-scale
frontend project — three roles (Customer, Merchant, Admin), Supabase for auth and
data, cash-on-delivery only, no real payments or live tracking yet.

## Tech stack

- **Framework**: Next.js 16 (App Router, TypeScript, Turbopack)
- **Styling**: Tailwind CSS v4
- **Backend**: Supabase (Postgres + Auth + Row Level Security)
- **Deploy target**: Vercel (not yet configured — this repo is set up for local development)

## Features

### Customer
- Browse restaurants → view a restaurant's menu (grouped by category)
- Cart (persisted in `localStorage`, scoped to one restaurant at a time)
- Checkout — cash on delivery is the only payment method
- Order status page with a visual progress stepper (Placed → Confirmed → Out for delivery → Delivered)
- Order history

### Merchant
- Dashboard listing incoming orders for their restaurant (read-only — status changes are an admin action)
- Menu management: add, edit, delete menu items (name, price in RWF, description, image URL, category)
- First-time merchants without a restaurant yet see a short "set up your restaurant" form

### Admin
- Dashboard listing every order across every restaurant, filterable by status
- Change an order's status inline
- Assign a driver by name (plain text field — no driver accounts yet)

### Auth
- `/login` and `/signup` via Supabase Auth
- Signup lets you choose **Customer** or **Merchant** (Admin accounts are created manually in Supabase, not via signup)
- Role is stored on a `profiles` row and drives which dashboard you land on and what you're allowed to see

## Project structure

```
src/
  app/
    login/, signup/            Auth pages
    customer/                  Customer routes (layout guards role + wraps cart context)
      restaurants/[id]/        Restaurant menu page
      cart/, checkout/         Cart + checkout
      orders/, orders/[id]/    Order history + order status
    merchant/                  Merchant routes (layout guards role + restaurant onboarding)
      menu/, menu/new/, menu/[id]/edit/
    admin/                     Admin routes (layout guards role)
  components/                  Shared UI (role header, cart, forms, status badge/stepper)
  lib/
    supabase/                  Browser/server Supabase clients, session-refresh proxy, profile + merchant helpers
    types.ts                   Shared TypeScript types for DB rows
    format.ts                  RWF currency formatting
  proxy.ts                     Next.js 16 "proxy" (formerly middleware) — refreshes the Supabase
                                session and redirects unauthenticated visitors to /login
supabase/
  schema.sql                   Tables + Row Level Security policies — run this in the Supabase SQL Editor
scripts/
  seed.mjs                     Demo data seeder — run with `npm run seed`
```

## Database schema

Five tables, defined in [`supabase/schema.sql`](supabase/schema.sql):

| Table | Purpose |
|---|---|
| `profiles` | One row per auth user: `role` (`customer` \| `merchant` \| `admin`), `name`, `phone` |
| `merchants` | A restaurant, owned by a `profiles` row (`owner_id`) |
| `menu_items` | Items belonging to a merchant: `name`, `price_rwf` (integer), `description`, `image_url`, `category` |
| `orders` | `customer_id`, `merchant_id`, `status`, `driver_name`, `total_rwf`, `created_at` |
| `order_items` | Line items for an order, snapshotting `price_at_order` so later price edits don't rewrite history |

Prices are stored as whole RWF integers (no decimals).

### Row Level Security

RLS is enabled on every table:

- **profiles** — you can read/write your own row; admins can read every row; a merchant can also read the name of a customer who has ordered from them (needed for the merchant's incoming-orders dashboard)
- **merchants** / **menu_items** — publicly readable (so anyone can browse before logging in); only the owning merchant or an admin can write
- **orders** — a customer sees only their own orders; a merchant sees only orders placed at their restaurant; an admin sees and can update everything
- **order_items** — visible to whoever can see the parent order

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

Create a project at [supabase.com](https://supabase.com), then:

1. Open **SQL Editor** and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
2. Copy `.env.local` (already present, with placeholder values) and fill in real values from
   **Project Settings → API**:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

   The service role key is only used locally by the seed script below — it is never sent to the
   browser and `.env.local` is gitignored.

### 3. Seed demo data

```bash
npm run seed
```

This creates 3 restaurants (with 6 menu items each), 2 customer accounts, 3 merchant accounts,
1 admin account, and 6 sample orders spanning every status. All seeded accounts share the
password `password123`:

| Email | Role |
|---|---|
| `admin@demo.dev` | Admin |
| `customer1@demo.dev` (Alice Uwase) | Customer |
| `customer2@demo.dev` (Jean Mugisha) | Customer |
| `owner1@demo.dev` (Kigali Bites) | Merchant |
| `owner2@demo.dev` (Nyamirambo Grill) | Merchant |
| `owner3@demo.dev` (Kacyiru Kitchen) | Merchant |

The script is safe to re-run — it looks up existing users/rows by email instead of duplicating them.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run seed` | Populate Supabase with demo data (requires `.env.local`) |

## Out of scope for this phase

These are deliberately not implemented yet:

- Real payment integration (MTN MoMo / Airtel) — cash on delivery only
- Live map tracking, geolocation, or PostGIS
- Websockets or polling for live order updates (data is fetched fresh on each page load)
- Automated driver dispatch/matching — driver assignment is a plain text field
- Wallets, settlements, or finance reporting
- Deployment configuration (Vercel)
