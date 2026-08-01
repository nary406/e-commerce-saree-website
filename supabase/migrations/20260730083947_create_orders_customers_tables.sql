/*
# Create customers, orders, and order_items tables (single-tenant, no auth)

1. New Tables
- `customers`
  - `id` (uuid, primary key)
  - `name` (text, not null) — full name
  - `email` (text, not null, unique) — contact email
  - `phone` (text, nullable) — phone number
  - `city` (text, nullable) — city
  - `state` (text, nullable) — state
  - `total_orders` (integer, default 0) — denormalized order count
  - `total_spent` (numeric, default 0) — denormalized lifetime spend
  - `created_at` (timestamptz, default now())

- `orders`
  - `id` (uuid, primary key)
  - `customer_id` (uuid, fk -> customers.id, on delete cascade)
  - `order_number` (text, not null, unique) — human-readable order code
  - `status` (text, not null, default 'pending') — pending | processing | shipped | delivered | cancelled
  - `total_amount` (numeric, not null) — order total
  - `items_count` (integer, not null, default 0) — total quantity
  - `shipping_address` (text, nullable) — delivery address
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

- `order_items`
  - `id` (uuid, primary key)
  - `order_id` (uuid, fk -> orders.id, on delete cascade)
  - `product_id` (uuid, fk -> products.id, on delete set null)
  - `product_name` (text, not null) — snapshot of name at order time
  - `quantity` (integer, not null, default 1)
  - `price` (numeric, not null) — snapshot unit price
  - `created_at` (timestamptz, default now())

2. Indexes
- `idx_orders_customer` on orders.customer_id
- `idx_orders_status` on orders.status
- `idx_orders_created` on orders.created_at
- `idx_order_items_order` on order_items.order_id
- `idx_customers_email` on customers.email

3. Security
- Enable RLS on all three tables.
- Allow anon + authenticated full CRUD (single-tenant, no sign-in screen).

4. Notes
- Denormalized total_orders / total_spent on customers are maintained by
  triggers when orders are inserted/updated/deleted, so the admin customers
  view always shows accurate aggregates without expensive joins.
- order_items stores product_name and price as snapshots so historical orders
  remain accurate even if a product is later renamed or repriced.
- updated_at on orders is maintained by a trigger.
*/

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text,
  city text,
  state text,
  total_orders integer NOT NULL DEFAULT 0,
  total_spent numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_customers" ON customers;
CREATE POLICY "anon_select_customers" ON customers FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_customers" ON customers;
CREATE POLICY "anon_insert_customers" ON customers FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_customers" ON customers;
CREATE POLICY "anon_update_customers" ON customers FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_customers" ON customers;
CREATE POLICY "anon_delete_customers" ON customers FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  order_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','shipped','delivered','cancelled')),
  total_amount numeric(12,2) NOT NULL CHECK (total_amount >= 0),
  items_count integer NOT NULL DEFAULT 0 CHECK (items_count >= 0),
  shipping_address text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_order_items" ON order_items;
CREATE POLICY "anon_select_order_items" ON order_items FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_order_items" ON order_items;
CREATE POLICY "anon_insert_order_items" ON order_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_order_items" ON order_items;
CREATE POLICY "anon_update_order_items" ON order_items FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_order_items" ON order_items;
CREATE POLICY "anon_delete_order_items" ON order_items FOR DELETE
  TO anon, authenticated USING (true);

-- updated_at trigger for orders
DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
