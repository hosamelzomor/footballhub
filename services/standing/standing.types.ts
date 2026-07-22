/**
 * Types for the Standing module
 * Defines TypeScript interfaces for standing operations
 */

import { Standing } from "@prisma/client";

/**
 * Standing creation data
 */
export interface StandingCreateData {
  seasonId: string;
  groupId: string;
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

/**
 * Team performance data
 */
export interface TeamPerformance {
  id: string;
  gf: number;
  ga: number;
}

/**
 * Standing table row
 */
export interface StandingTableRow {
  groupId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}