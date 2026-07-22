/**
 * Types for the Knockout module
 * Defines TypeScript interfaces for knockout stage operations
 */

import { Match, Standing, Stage, Team } from "@prisma/client";

/**
 * Group standing with team and group information
 */
export interface GroupStandingWithRelations extends Standing {
  group: {
    id: string;
    name: string;
    code: string;
    createdAt: Date;
    updatedAt: Date;
    sortOrder: number;
    stageId: string;
  } | null;
  team: Team;
}

/**
 * Knockout match with team information
 */
export interface KnockoutMatchWithRelations extends Match {
  homeTeam: Team;
  awayTeam: Team;
}

/**
 * Stage type for knockout stages
 */
export type KnockoutStageType =
  | "ROUND_OF_32"
  | "ROUND_OF_16"
  | "QUARTER_FINAL"
  | "QUARTERFINALS"
  | "SEMI_FINAL"
  | "SEMIFINALS"
  | "THIRD_PLACE"
  | "FINAL";

/**
 * Qualified team for knockout stage
 */
export interface QualifiedTeam {
  teamId: string;
  points: number;
  goalDifference: number;
  goalsFor: number;
  groupId?: string | null;
}

/**
 * Knockout generation result
 */
export interface KnockoutGenerationResult {
  qualified: number;
  simulated: number;
}

/**
 * Team ranking criteria
 */
export interface TeamRanking {
  points: number;
  goalDifference: number;
  goalsFor: number;
}