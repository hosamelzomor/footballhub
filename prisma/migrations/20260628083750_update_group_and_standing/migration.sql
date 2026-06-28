/*
  Warnings:

  - Added the required column `code` to the `groups` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `groups` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "groups" ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "standings" ADD COLUMN     "groupId" TEXT;

-- CreateIndex
CREATE INDEX "standings_groupId_idx" ON "standings"("groupId");

-- AddForeignKey
ALTER TABLE "standings" ADD CONSTRAINT "standings_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
