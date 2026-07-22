/*
  Warnings:

  - Added the required column `ruleset` to the `simulations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tournamentId` to the `simulations` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "SimulationStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "simulations" ADD COLUMN     "ruleset" JSONB NOT NULL,
ADD COLUMN     "status" "SimulationStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "tournamentId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "match_overrides" (
    "id" TEXT NOT NULL,
    "simulationId" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "homeScore" INTEGER NOT NULL,
    "awayScore" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "match_overrides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulation_projections" (
    "id" TEXT NOT NULL,
    "simulationId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "simulation_projections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_teams" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "pot" INTEGER,
    "position" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_teams_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "match_overrides_simulationId_idx" ON "match_overrides"("simulationId");

-- CreateIndex
CREATE INDEX "match_overrides_matchId_idx" ON "match_overrides"("matchId");

-- CreateIndex
CREATE INDEX "match_overrides_userId_idx" ON "match_overrides"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "simulation_projections_simulationId_key" ON "simulation_projections"("simulationId");

-- CreateIndex
CREATE INDEX "group_teams_groupId_idx" ON "group_teams"("groupId");

-- CreateIndex
CREATE INDEX "group_teams_teamId_idx" ON "group_teams"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "group_teams_groupId_teamId_key" ON "group_teams"("groupId", "teamId");

-- AddForeignKey
ALTER TABLE "match_overrides" ADD CONSTRAINT "match_overrides_simulationId_fkey" FOREIGN KEY ("simulationId") REFERENCES "simulations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_overrides" ADD CONSTRAINT "match_overrides_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_overrides" ADD CONSTRAINT "match_overrides_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulation_projections" ADD CONSTRAINT "simulation_projections_simulationId_fkey" FOREIGN KEY ("simulationId") REFERENCES "simulations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_teams" ADD CONSTRAINT "group_teams_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_teams" ADD CONSTRAINT "group_teams_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
