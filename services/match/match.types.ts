/**
 * Types for the Match module
 * Defines TypeScript interfaces for match operations
 */

import { Match, Team } from "@prisma/client";

/**
 * Match with team relations
 */
export interface MatchWithRelations extends Match {
  homeTeam?: Team | null;
  awayTeam?: Team | null;
}

/**
 * Match creation data
 */
export interface MatchCreateData {
  stageId: string;
  groupId?: string;
  homeTeamId: string;
  awayTeamId: string;
  kickoff?: Date;
}

/**
 * Match result update data
 */
export interface MatchResultUpdate {
  homeScore: number;
  awayScore: number;
}

/**
 * Match status type
 */
export type MatchStatus = "SCHEDULED" | "IN_PROGRESS" | "FINISHED" | "POSTPONED";