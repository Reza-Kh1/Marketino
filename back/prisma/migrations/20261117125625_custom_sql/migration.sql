CREATE UNIQUE INDEX "wallets_one_platform_idx" ON "wallets" ("is_platform")
WHERE
    "is_platform" = true;

CREATE EXTENSION IF NOT EXISTS btree_gin;
CREATE INDEX banners_position_gin ON banners USING GIN (position);