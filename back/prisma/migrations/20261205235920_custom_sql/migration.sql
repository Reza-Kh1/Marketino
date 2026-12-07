-- This is an empty migration.
CREATE UNIQUE INDEX IF NOT EXISTS wallets_one_platform_idx ON wallets (is_platform) WHERE is_platform = true;

CREATE EXTENSION IF NOT EXISTS btree_gin;
CREATE INDEX IF NOT EXISTS banners_position_gin ON banners USING GIN (position);

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS products_title_trgm ON products USING GIN (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS wt_settle_idx ON wallet_transactions (settlement_date)
  WHERE type = 'sale_settlement' AND status = 'pending' AND settlement_date IS NOT NULL;

ALTER TABLE offers ADD CONSTRAINT offers_qty_nonneg CHECK (quantity >= 0);
ALTER TABLE wallets ADD CONSTRAINT wallets_nonneg
  CHECK (balance >= 0 AND pending_balance >= 0 AND withdraw_balance >= 0);

ALTER TABLE offers ADD CONSTRAINT offers_price_ok CHECK (price > 0 AND effective_price >= 0 AND effective_price <= price);
ALTER TABLE wallets ADD CONSTRAINT wallets_nonneg CHECK (balance >= 0 AND pending_balance >= 0 AND withdraw_balance >= 0 AND frozen_balance >= 0);
CREATE UNIQUE INDEX bank_accounts_one_default_idx ON bank_accounts (user_id) WHERE is_default;
