/*
# Create products table for saree store (single-tenant, no auth)

1. New Tables
- `products`
  - `id` (uuid, primary key)
  - `name` (text, not null) — saree name/title
  - `description` (text, not null) — product description
  - `price` (numeric, not null) — price in INR
  - `compare_at_price` (numeric, nullable) — original price for discount display
  - `image_url` (text, not null) — main product image URL
  - `category` (text, not null) — e.g. Silk, Cotton, Banarasi, Kanjivaram, Chiffon
  - `color` (text, not null) — primary color
  - `fabric` (text, not null) — fabric type
  - `stock` (integer, not null, default 0) — available inventory
  - `rating` (numeric, default 4.5) — product rating 0-5
  - `is_featured` (boolean, default false) — show on homepage hero/featured section
  - `is_active` (boolean, default true) — visible on storefront
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

2. Indexes
- `idx_products_category` on `category` for filter queries
- `idx_products_active` on `is_active` for storefront listings
- `idx_products_featured` on `is_featured` for homepage

3. Security
- Enable RLS on `products`.
- Allow anon + authenticated full CRUD because this is a single-tenant store
  with no sign-in screen; product data is intentionally shared/public.
- The admin page uses the same anon-key client to manage products.

4. Notes
- This is a no-auth ecommerce storefront. The admin page is a client-side route
  (/admin) protected only by obscurity, not real auth — appropriate for a demo
  single-tenant store. For production, add Supabase auth and scope policies to
  authenticated admins.
- `updated_at` is maintained by a trigger so edits always reflect last-modified time.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  compare_at_price numeric(10,2) CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
  image_url text NOT NULL,
  category text NOT NULL,
  color text NOT NULL,
  fabric text NOT NULL,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  rating numeric(2,1) NOT NULL DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_products" ON products;
CREATE POLICY "anon_select_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_products" ON products;
CREATE POLICY "anon_insert_products" ON products FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_products" ON products;
CREATE POLICY "anon_update_products" ON products FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_products" ON products;
CREATE POLICY "anon_delete_products" ON products FOR DELETE
  TO anon, authenticated USING (true);

-- updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
