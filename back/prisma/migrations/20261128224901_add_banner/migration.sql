/*
  Warnings:

  - The values [home_top,home_middle,sidebar,mobile] on the enum `BannerPosition` will be removed. If these variants are still used in the database, this will fail.
  - You are about to alter the column `commission_rate` on the `stores` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,2)` to `Decimal(5,2)`.
  - Changed the column `position` on the `banners` table from a scalar field to a list field. If there are non-null values in that column, this step will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "BannerPosition_new" AS ENUM ('HOME', 'SIDEBAR', 'MOBILE', 'OFF', 'PRODUCT', 'ALL', 'STORES');
ALTER TABLE "banners" ALTER COLUMN "position" DROP DEFAULT;
ALTER TABLE "banners" ALTER COLUMN "position" TYPE "BannerPosition_new"[] USING ("position"::text::"BannerPosition_new"[]);
ALTER TYPE "BannerPosition" RENAME TO "BannerPosition_old";
ALTER TYPE "BannerPosition_new" RENAME TO "BannerPosition";
DROP TYPE "BannerPosition_old";
ALTER TABLE "banners" ALTER COLUMN "position" SET DEFAULT ARRAY[]::"BannerPosition"[];
COMMIT;

-- AlterTable
ALTER TABLE "banners" ALTER COLUMN "position" SET DEFAULT ARRAY[]::"BannerPosition"[],
ALTER COLUMN "position" SET DATA TYPE "BannerPosition"[];

-- AlterTable
ALTER TABLE "stores" ALTER COLUMN "commission_rate" SET DATA TYPE DECIMAL(5,2);
