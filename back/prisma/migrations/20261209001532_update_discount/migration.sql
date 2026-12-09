/*
  Warnings:

  - A unique constraint covering the columns `[checkout_id,store_id]` on the table `orders` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentStatus" ADD VALUE 'failed';
ALTER TYPE "PaymentStatus" ADD VALUE 'needs_refund';

-- DropIndex
DROP INDEX "banners_position_gin";

-- DropIndex
DROP INDEX "products_title_trgm";

-- AlterTable
ALTER TABLE "discount_codes" ALTER COLUMN "starts_at" SET DATA TYPE TIMESTAMPTZ(3),
ALTER COLUMN "ends_at" SET DATA TYPE TIMESTAMPTZ(3);

-- CreateIndex
CREATE INDEX "cart_items_offer_id_idx" ON "cart_items"("offer_id");

-- CreateIndex
CREATE INDEX "discount_code_usages_discount_code_id_user_id_idx" ON "discount_code_usages"("discount_code_id", "user_id");

-- CreateIndex
CREATE INDEX "discount_codes_store_id_idx" ON "discount_codes"("store_id");

-- CreateIndex
CREATE INDEX "offers_store_id_product_id_idx" ON "offers"("store_id", "product_id");

-- CreateIndex
CREATE INDEX "order_items_offerId_idx" ON "order_items"("offerId");

-- CreateIndex
CREATE INDEX "order_items_product_id_idx" ON "order_items"("product_id");

-- CreateIndex
CREATE INDEX "order_items_variant_id_idx" ON "order_items"("variant_id");

-- CreateIndex
CREATE INDEX "orders_store_id_status_created_at_idx" ON "orders"("store_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "orders_created_at_idx" ON "orders"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "orders_checkout_id_store_id_key" ON "orders"("checkout_id", "store_id");

-- CreateIndex
CREATE INDEX "products_created_by_store_id_idx" ON "products"("created_by_store_id");

-- CreateIndex
CREATE INDEX "qna_userId_idx" ON "qna"("userId");

-- CreateIndex
CREATE INDEX "reviews_product_id_is_approved_created_at_idx" ON "reviews"("product_id", "is_approved", "created_at");
