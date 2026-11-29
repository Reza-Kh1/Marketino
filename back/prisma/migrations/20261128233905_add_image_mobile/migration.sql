-- DropIndex
DROP INDEX "banners_position_gin";

-- AlterTable
ALTER TABLE "banners" ADD COLUMN     "campaign" TEXT,
ADD COLUMN     "click_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "cta_bg" TEXT,
ADD COLUMN     "cta_color" TEXT,
ADD COLUMN     "cta_text" TEXT,
ADD COLUMN     "image_mobile" TEXT;

-- CreateIndex
CREATE INDEX "banners_is_active_starts_at_ends_at_idx" ON "banners"("is_active", "starts_at", "ends_at");
