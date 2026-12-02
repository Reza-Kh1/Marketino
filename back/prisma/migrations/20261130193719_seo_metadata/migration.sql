/*
  Warnings:

  - You are about to drop the column `type` on the `site_settings` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `site_settings` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `value` on the `site_settings` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropIndex
DROP INDEX "seo_metadata_page_path_idx";

-- AlterTable
ALTER TABLE "seo_metadata" ADD COLUMN     "content" TEXT,
ADD COLUMN     "is_published" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "json_ld" JSONB,
ADD COLUMN     "og_description" TEXT,
ADD COLUMN     "og_title" TEXT,
ADD COLUMN     "page_title" TEXT,
ADD COLUMN     "show_in_footer" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "site_settings" DROP COLUMN "type",
ADD COLUMN     "group" TEXT NOT NULL DEFAULT 'general',
ADD COLUMN     "is_public" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "value",
ADD COLUMN     "value" JSONB NOT NULL;

-- CreateIndex
CREATE INDEX "seo_metadata_show_in_footer_is_published_sort_order_idx" ON "seo_metadata"("show_in_footer", "is_published", "sort_order");

-- CreateIndex
CREATE INDEX "site_settings_group_is_public_idx" ON "site_settings"("group", "is_public");
