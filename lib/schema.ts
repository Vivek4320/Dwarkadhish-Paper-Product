/**
 * Database schema for the store (Neon / PostgreSQL).
 * lib/db.ts runs this automatically (idempotent) the first time the server
 * touches the database, so there is no separate migration step.
 */
export const SCHEMA_SQL = `
-- Customer photos for the front/back cover.
-- PostgreSQL bytea remains available as a local-development fallback.
CREATE TABLE IF NOT EXISTS photos (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner       text NOT NULL,            -- 'user:<clerk id>' or 'guest:<uuid>'
  mime        text NOT NULL,
  size        integer NOT NULL,
  data        bytea,
  storage_key text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE photos ALTER COLUMN data DROP NOT NULL;
ALTER TABLE photos ADD COLUMN IF NOT EXISTS storage_key text;
CREATE INDEX IF NOT EXISTS photos_owner_idx ON photos (owner);

-- One row per designed notebook in a cart.
CREATE TABLE IF NOT EXISTS cart_items (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner           text NOT NULL,
  template_id     text NOT NULL,
  pages           integer NOT NULL,
  quantity        integer NOT NULL CHECK (quantity BETWEEN 1 AND 999),
  front_photo_id  uuid REFERENCES photos(id) ON DELETE SET NULL,
  back_photo_id   uuid REFERENCES photos(id) ON DELETE SET NULL,
  design          jsonb NOT NULL DEFAULT '{}'::jsonb,  -- cover text, colours, positions, zoom
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cart_items_owner_idx ON cart_items (owner, created_at);

CREATE TABLE IF NOT EXISTS customer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner text NOT NULL,
  razorpay_order_id text NOT NULL UNIQUE,
  razorpay_payment_id text UNIQUE,
  amount_paise integer NOT NULL,
  currency text NOT NULL DEFAULT 'INR',
  customer jsonb NOT NULL,
  item jsonb NOT NULL,
  status text NOT NULL DEFAULT 'paid',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS tracking_number text;
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'paid';
ALTER TABLE customer_orders ALTER COLUMN razorpay_payment_id DROP NOT NULL;
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS refund_id text;
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS refunded_amount_paise integer NOT NULL DEFAULT 0;
ALTER TABLE customer_orders ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE customer_orders ALTER COLUMN status SET DEFAULT 'pending';
CREATE INDEX IF NOT EXISTS customer_orders_owner_idx ON customer_orders (owner, created_at DESC);

CREATE TABLE IF NOT EXISTS payment_attempts (
  idempotency_key text PRIMARY KEY,
  owner text NOT NULL,
  request_hash text NOT NULL,
  razorpay_order_id text UNIQUE,
  amount_paise integer NOT NULL,
  currency text NOT NULL DEFAULT 'INR',
  customer jsonb NOT NULL,
  item jsonb NOT NULL,
  coupon_code text,
  coupon_reserved boolean NOT NULL DEFAULT false,
  expires_at timestamptz NOT NULL DEFAULT now()+interval '30 minutes',
  reservation_sku text,
  reservation_quantity integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'creating',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE payment_attempts ADD COLUMN IF NOT EXISTS coupon_reserved boolean NOT NULL DEFAULT false;
ALTER TABLE payment_attempts ADD COLUMN IF NOT EXISTS expires_at timestamptz NOT NULL DEFAULT now()+interval '30 minutes';
ALTER TABLE payment_attempts ADD COLUMN IF NOT EXISTS reservation_sku text;
ALTER TABLE payment_attempts ADD COLUMN IF NOT EXISTS reservation_quantity integer NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS payment_webhook_events (
  event_id text PRIMARY KEY,
  event_type text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS inventory (
  sku text PRIMARY KEY,
  stock integer NOT NULL CHECK (stock >= 0),
  reserved integer NOT NULL DEFAULT 0 CHECK (reserved >= 0 AND reserved <= stock),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS coupons (
  code text PRIMARY KEY,
  discount_type text NOT NULL CHECK (discount_type IN ('percent','fixed')),
  discount_value integer NOT NULL CHECK (discount_value > 0),
  min_order_paise integer NOT NULL DEFAULT 0 CHECK (min_order_paise >= 0),
  max_uses integer,
  uses integer NOT NULL DEFAULT 0,
  reserved_uses integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS reserved_uses integer NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS audit_logs (
  id bigserial PRIMARY KEY,
  actor text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs (created_at DESC);
CREATE TABLE IF NOT EXISTS api_rate_limits (
  bucket text PRIMARY KEY,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_push_subscriptions (
  endpoint text PRIMARY KEY,
  subscription jsonb NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS notification_outbox (
  id bigserial PRIMARY KEY,
  order_id uuid REFERENCES customer_orders(id) ON DELETE CASCADE,
  kind text NOT NULL,
  recipient text NOT NULL,
  sent_at timestamptz,
  claimed_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(order_id, kind, recipient)
);
ALTER TABLE notification_outbox ADD COLUMN IF NOT EXISTS claimed_at timestamptz;
CREATE TABLE IF NOT EXISTS refunds (
  id text PRIMARY KEY,
  razorpay_refund_id text UNIQUE,
  order_id uuid NOT NULL REFERENCES customer_orders(id),
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  status text NOT NULL DEFAULT 'processing',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE refunds ADD COLUMN IF NOT EXISTS razorpay_refund_id text UNIQUE;

`;
