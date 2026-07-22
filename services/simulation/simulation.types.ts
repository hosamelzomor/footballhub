/**
 * Types for the Simulation Engine
 * Defines TypeScript interfaces for simulation operations
 */

import { Match, Team, Standing, Stage, MatchStatus, StageType } from "@prisma/client";

/**
 * Tiebreaker types
 */
export type Tiebreaker = "POINTS" | "GOAL_DIFFERENCE" | "GOALS_SCORED" | "HEAD_TO_HEAD" | "FAIR_PLAY" | "DRAWING_OF_LOTS";

/**
 * Knockout stage types
 */
export type KnockoutStage = "ROUND_OF_32" | "ROUND_OF_16" | "QUARTER_FINAL" | "SEMI_FINAL" | "THIRD_PLACE" | "FINAL";

/**
 * Simulation ruleset for different tournament formats
 */
export interface SimulationRuleset {
  id: string;
  name: string;
  tournamentType: "WORLD_CUP" | "CHAMPIONS_LEAGUE" | "DOMESTIC_LEAGUE";
  groupCount: number;
  teamsPerGroup: number;
  qualificationRules: {
    groupWinners: number;
    groupRunnersUp: number;
    bestThirdPlace: number;
  };
  tiebreakers: Tiebreaker[];
  knockoutStages: KnockoutStage[];
}

/**
 * User override for match results
 */
export interface MatchOverride {
  id: string;
  matchId: string;
  homeScore: number;
  awayScore: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Simulation projection data
 */
export interface SimulationProjection {
  id: string;
  simulationId: string;
  groupStandings: GroupStandingProjection[];
  knockoutBracket: KnockoutBracket;
  qualifiedTeams: QualifiedTeam[];
  topScorers: TopScorer[];
  lastUpdated: Date;
}

/**
 * Group standing projection
 */
export interface GroupStandingProjection {
  groupId: string;
  groupCode: string;
  groupName: string;
  teams: TeamStanding[];
}

/**
 * Team standing in group
 */
export interface TeamStanding {
  teamId: string;
  teamName: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  qualified: boolean;
  knockoutStage?: string;
}

/**
 * Knockout bracket structure
 */
export interface KnockoutBracket {
  roundOf32?: KnockoutRound;
  roundOf16?: KnockoutRound;
  quarterFinals?: KnockoutRound;
  semiFinals?: KnockoutRound;
  thirdPlace?: KnockoutMatch[];
  final?: KnockoutMatch[];
}

/**
 * Knockout round
 */
export interface KnockoutRound {
  matches: KnockoutMatch[];
}

/**
 * Knockout match
 */
export interface KnockoutMatch {
  id: string;
  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;
  homeScore?: number;
  awayScore?: number;
  winnerId?: string;
  winnerName?: string;
  stage: string;
  status: "SCHEDULED" | "FINISHED";
}

/**
 * Qualified team for knockout stage
 */
export interface QualifiedTeam {
  teamId: string;
  teamName: string;
  groupId: string;
  groupCode: string;
  position: number;
  knockoutStage: string;
}

/**
 * Top scorer data
 */
export interface TopScorer {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  goals: number;
}

/**
 * Simulation with relations
 */
export interface SimulationWithRelations {
  id: string;
  userId: string;
  tournamentId: string;
  seasonId: string;
  name: string;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  ruleset: SimulationRuleset;
  createdAt: Date;
  updatedAt: Date;
  overrides?: MatchOverride[];
  projection?: SimulationProjection;
}