/*
  Warnings:

  - Added the required column `block_id` to the `Content` table without a default value. This is not possible if the table is not empty.
  - Added the required column `variant` to the `Content` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Content" ADD COLUMN     "block_id" TEXT NOT NULL,
ADD COLUMN     "title" TEXT,
ADD COLUMN     "variant" TEXT NOT NULL;
