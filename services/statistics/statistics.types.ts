/**
 * Types for the Statistics module
 * Defines TypeScript interfaces for tournament statistics
 */

export interface TournamentStatistics {
  topScorers: TopScorer[];
  topAssists: TopAssister[];
  mostGoalsByTeam: TeamGoalStats[];
  bestDefense: TeamDefenseStats[];
  biggestWin: MatchResultStats | null;
  mostDraws: TeamDrawStats[];
  winsLeaderboard: TeamRecordStats[];
  drawsLeaderboard: TeamRecordStats[];
  lossesLeaderboard: TeamRecordStats[];
  goalsForLeaderboard: TeamGoalStats[];
  goalsAgainstLeaderboard: TeamGoalStats[];
  tournamentChampion: string | null;
  tournamentRunnerUp: string | null;
}

export interface TopScorer {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  goals: number;
}

export interface TopAssister {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  assists: number;
}

export interface TeamGoalStats {
  teamId: string;
  teamName: string;
  goalsFor: number;
}

export interface TeamDefenseStats {
  teamId: string;
  teamName: string;
  goalsAgainst: number;
}

export interface MatchResultStats {
  matchId: string;
  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;
  homeScore: number;
  awayScore: number;
  goalDifference: number;
}

export interface TeamDrawStats {
  teamId: string;
  teamName: string;
  draws: number;
}

export interface TeamRecordStats {
  teamId: string;
  teamName: string;
  count: number;
}

export interface TournamentStatsParams {
  seasonId: string;
  simulationId?: string;
}