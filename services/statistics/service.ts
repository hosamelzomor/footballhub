import prisma from "@/lib/prisma";
import { AppError, NotFoundError } from "@/lib/api-error";
import {
  TournamentStatistics,
  TopScorer,
  TopAssister,
  TeamGoalStats,
  TeamDefenseStats,
  MatchResultStats,
  TeamDrawStats,
  TeamRecordStats,
  TournamentStatsParams,
} from "./statistics.types";
import { MatchOverride } from "../simulation/simulation.types";

export class StatisticsService {
  async getTournamentStatistics(params: TournamentStatsParams): Promise<TournamentStatistics> {
    const { seasonId, simulationId } = params;

    if (!seasonId) {
      throw new AppError("VALIDATION_ERROR", "Season ID is required", 400);
    }

    // Get all matches for the season
    const matches = await prisma.match.findMany({
      where: { stage: { seasonId } },
      include: {
        homeTeam: true,
        awayTeam: true,
        group: true,
        events: true,
      },
    });

    // Get overrides if simulationId is provided
    let overrides: MatchOverride[] = [];
    if (simulationId) {
      const simulation = await prisma.simulation.findUnique({
        where: { id: simulationId },
        include: { overrides: true },
      });

      if (!simulation) {
        throw new NotFoundError("Simulation not found");
      }
      overrides = simulation.overrides;
    }

    // Apply overrides to matches
    const mergedMatches = this.applyOverrides(matches, overrides);

    // Filter finished matches
    const finishedMatches = mergedMatches.filter(
      (m) => m.status === "FINISHED" && m.homeScore !== null && m.awayScore !== null
    );

    // Calculate statistics
    const topScorers = this.calculateTopScorers(finishedMatches);
    const topAssists = this.calculateTopAssists(finishedMatches);
    const mostGoalsByTeam = this.calculateMostGoalsByTeam(finishedMatches);
    const bestDefense = this.calculateBestDefense(finishedMatches);
    const biggestWin = this.calculateBiggestWin(finishedMatches);
    const mostDraws = this.calculateMostDraws(finishedMatches);
    const winsLeaderboard = this.calculateWinsLeaderboard(finishedMatches);
    const drawsLeaderboard = this.calculateDrawsLeaderboard(finishedMatches);
    const lossesLeaderboard = this.calculateLossesLeaderboard(finishedMatches);
    const goalsForLeaderboard = this.calculateGoalsForLeaderboard(finishedMatches);
    const goalsAgainstLeaderboard = this.calculateGoalsAgainstLeaderboard(finishedMatches);

    // Get tournament champion and runner-up from knockout bracket
    const { tournamentChampion, tournamentRunnerUp } = await this.getTournamentChampionAndRunnerUp(
      seasonId,
      simulationId
    );

    return {
      topScorers,
      topAssists,
      mostGoalsByTeam,
      bestDefense,
      biggestWin,
      mostDraws,
      winsLeaderboard,
      drawsLeaderboard,
      lossesLeaderboard,
      goalsForLeaderboard,
      goalsAgainstLeaderboard,
      tournamentChampion,
      tournamentRunnerUp,
    };
  }

  private applyOverrides(
    matches: Array<{
      id: string;
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      status: string;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
      group: { id: string; code: string; name: string } | null;
      events: Array<{ eventType: string; teamId: string | null; playerId: string | null }>;
    }>,
    overrides: MatchOverride[]
  ): Array<{
    id: string;
    homeTeamId: string;
    awayTeamId: string;
    homeScore: number | null;
    awayScore: number | null;
    status: string;
    homeTeam: { id: string; name: string };
    awayTeam: { id: string; name: string };
    group: { id: string; code: string; name: string } | null;
    events: Array<{ eventType: string; teamId: string | null; playerId: string | null }>;
  }> {
    const overrideMap = new Map<string, MatchOverride>();
    overrides.forEach((override) => overrideMap.set(override.matchId, override));

    return matches.map((match) => {
      const override = overrideMap.get(match.id);
      if (override) {
        return {
          ...match,
          homeScore: override.homeScore,
          awayScore: override.awayScore,
          status: "FINISHED" as const,
        };
      }
      return match;
    });
  }

  private calculateTopScorers(
    matches: Array<{
      id: string;
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
      events: Array<{ eventType: string; teamId: string | null; playerId: string | null }>;
    }>
  ): TopScorer[] {
    const playerGoals = new Map<string, { goals: number; playerName: string; teamId: string; teamName: string }>();

    // Count goals from match events
    matches.forEach((match) => {
      match.events.forEach((event) => {
        if (event.eventType === "GOAL" && event.playerId) {
          const team = match.homeTeamId === event.teamId ? match.homeTeam : match.awayTeam;
          const key = `${event.playerId}-${match.id}`;
          if (!playerGoals.has(key)) {
            playerGoals.set(key, {
              goals: 0,
              playerName: `Player ${event.playerId.slice(0, 8)}`,
              teamId: team.id,
              teamName: team.name,
            });
          }
          const player = playerGoals.get(key)!;
          player.goals++;
        }
      });
    });

    // Also count goals from match scores (fallback)
    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        // Home team goals
        const homeKey = `${match.homeTeamId}-home-${match.id}`;
        if (!playerGoals.has(homeKey)) {
          playerGoals.set(homeKey, {
            goals: 0,
            playerName: match.homeTeam.name,
            teamId: match.homeTeamId,
            teamName: match.homeTeam.name,
          });
        }
        const homePlayer = playerGoals.get(homeKey)!;
        homePlayer.goals += match.homeScore;

        // Away team goals
        const awayKey = `${match.awayTeamId}-away-${match.id}`;
        if (!playerGoals.has(awayKey)) {
          playerGoals.set(awayKey, {
            goals: 0,
            playerName: match.awayTeam.name,
            teamId: match.awayTeamId,
            teamName: match.awayTeam.name,
          });
        }
        const awayPlayer = playerGoals.get(awayKey)!;
        awayPlayer.goals += match.awayScore;
      }
    });

    // Convert to array and sort
    const scorers: TopScorer[] = Array.from(playerGoals.values()).map((p) => ({
      playerId: p.playerName.includes("Player") ? p.teamId : p.playerName,
      playerName: p.playerName,
      teamId: p.teamId,
      teamName: p.teamName,
      goals: p.goals,
    }));

    return scorers.sort((a, b) => b.goals - a.goals).slice(0, 10);
  }

  private calculateTopAssists(
    matches: Array<{
      id: string;
      homeTeamId: string;
      awayTeamId: string;
      events: Array<{ eventType: string; teamId: string | null; playerId: string | null }>;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TopAssister[] {
    const playerAssists = new Map<string, { assists: number; playerName: string; teamId: string; teamName: string }>();

    // Count assists from match events
    matches.forEach((match) => {
      match.events.forEach((event) => {
        if (event.eventType === "ASSIST" && event.playerId) {
          const team = match.homeTeamId === event.teamId ? match.homeTeam : match.awayTeam;
          const key = `${event.playerId}-${match.id}`;
          if (!playerAssists.has(key)) {
            playerAssists.set(key, {
              assists: 0,
              playerName: `Player ${event.playerId.slice(0, 8)}`,
              teamId: team.id,
              teamName: team.name,
            });
          }
          const player = playerAssists.get(key)!;
          player.assists++;
        }
      });
    });

    // Convert to array and sort
    const assisters: TopAssister[] = Array.from(playerAssists.values()).map((p) => ({
      playerId: p.playerName.includes("Player") ? p.teamId : p.playerName,
      playerName: p.playerName,
      teamId: p.teamId,
      teamName: p.teamName,
      assists: p.assists,
    }));

    return assisters.sort((a, b) => b.assists - a.assists).slice(0, 10);
  }

  private calculateMostGoalsByTeam(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamGoalStats[] {
    const teamGoals = new Map<string, { goalsFor: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        // Home team goals
        if (!teamGoals.has(match.homeTeamId)) {
          teamGoals.set(match.homeTeamId, { goalsFor: 0, teamName: match.homeTeam.name });
        }
        teamGoals.get(match.homeTeamId)!.goalsFor += match.homeScore;

        // Away team goals
        if (!teamGoals.has(match.awayTeamId)) {
          teamGoals.set(match.awayTeamId, { goalsFor: 0, teamName: match.awayTeam.name });
        }
        teamGoals.get(match.awayTeamId)!.goalsFor += match.awayScore;
      }
    });

    const result: TeamGoalStats[] = Array.from(teamGoals.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      goalsFor: t.goalsFor,
    }));

    return result.sort((a, b) => b.goalsFor - a.goalsFor);
  }

  private calculateBestDefense(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamDefenseStats[] {
    const teamDefense = new Map<string, { goalsAgainst: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        // Home team goals against
        if (!teamDefense.has(match.homeTeamId)) {
          teamDefense.set(match.homeTeamId, { goalsAgainst: 0, teamName: match.homeTeam.name });
        }
        teamDefense.get(match.homeTeamId)!.goalsAgainst += match.awayScore;

        // Away team goals against
        if (!teamDefense.has(match.awayTeamId)) {
          teamDefense.set(match.awayTeamId, { goalsAgainst: 0, teamName: match.awayTeam.name });
        }
        teamDefense.get(match.awayTeamId)!.goalsAgainst += match.homeScore;
      }
    });

    const result: TeamDefenseStats[] = Array.from(teamDefense.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      goalsAgainst: t.goalsAgainst,
    }));

    return result.sort((a, b) => a.goalsAgainst - b.goalsAgainst);
  }

  private calculateBiggestWin(
    matches: Array<{
      id: string;
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): MatchResultStats | null {
    let biggestWin: MatchResultStats | null = null;
    let maxDifference = 0;

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        const difference = Math.abs(match.homeScore - match.awayScore);
        if (difference > maxDifference) {
          maxDifference = difference;
          biggestWin = {
            matchId: match.id,
            homeTeamId: match.homeTeamId,
            homeTeamName: match.homeTeam.name,
            awayTeamId: match.awayTeamId,
            awayTeamName: match.awayTeam.name,
            homeScore: match.homeScore,
            awayScore: match.awayScore,
            goalDifference: difference,
          };
        }
      }
    });

    return biggestWin;
  }

  private calculateMostDraws(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamDrawStats[] {
    const teamDraws = new Map<string, { draws: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null && match.homeScore === match.awayScore) {
        // Home team draw
        if (!teamDraws.has(match.homeTeamId)) {
          teamDraws.set(match.homeTeamId, { draws: 0, teamName: match.homeTeam.name });
        }
        teamDraws.get(match.homeTeamId)!.draws++;

        // Away team draw
        if (!teamDraws.has(match.awayTeamId)) {
          teamDraws.set(match.awayTeamId, { draws: 0, teamName: match.awayTeam.name });
        }
        teamDraws.get(match.awayTeamId)!.draws++;
      }
    });

    const result: TeamDrawStats[] = Array.from(teamDraws.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      draws: t.draws,
    }));

    return result.sort((a, b) => b.draws - a.draws);
  }

  private calculateWinsLeaderboard(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamRecordStats[] {
    const teamWins = new Map<string, { wins: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        if (match.homeScore > match.awayScore) {
          // Home team win
          if (!teamWins.has(match.homeTeamId)) {
            teamWins.set(match.homeTeamId, { wins: 0, teamName: match.homeTeam.name });
          }
          teamWins.get(match.homeTeamId)!.wins++;
        } else if (match.awayScore > match.homeScore) {
          // Away team win
          if (!teamWins.has(match.awayTeamId)) {
            teamWins.set(match.awayTeamId, { wins: 0, teamName: match.awayTeam.name });
          }
          teamWins.get(match.awayTeamId)!.wins++;
        }
      }
    });

    const result: TeamRecordStats[] = Array.from(teamWins.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      count: t.wins,
    }));

    return result.sort((a, b) => b.count - a.count);
  }

  private calculateDrawsLeaderboard(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamRecordStats[] {
    const teamDraws = new Map<string, { draws: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null && match.homeScore === match.awayScore) {
        // Home team draw
        if (!teamDraws.has(match.homeTeamId)) {
          teamDraws.set(match.homeTeamId, { draws: 0, teamName: match.homeTeam.name });
        }
        teamDraws.get(match.homeTeamId)!.draws++;

        // Away team draw
        if (!teamDraws.has(match.awayTeamId)) {
          teamDraws.set(match.awayTeamId, { draws: 0, teamName: match.awayTeam.name });
        }
        teamDraws.get(match.awayTeamId)!.draws++;
      }
    });

    const result: TeamRecordStats[] = Array.from(teamDraws.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      count: t.draws,
    }));

    return result.sort((a, b) => b.count - a.count);
  }

  private calculateLossesLeaderboard(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamRecordStats[] {
    const teamLosses = new Map<string, { losses: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        if (match.homeScore < match.awayScore) {
          // Home team loss
          if (!teamLosses.has(match.homeTeamId)) {
            teamLosses.set(match.homeTeamId, { losses: 0, teamName: match.homeTeam.name });
          }
          teamLosses.get(match.homeTeamId)!.losses++;
        } else if (match.awayScore < match.homeScore) {
          // Away team loss
          if (!teamLosses.has(match.awayTeamId)) {
            teamLosses.set(match.awayTeamId, { losses: 0, teamName: match.awayTeam.name });
          }
          teamLosses.get(match.awayTeamId)!.losses++;
        }
      }
    });

    const result: TeamRecordStats[] = Array.from(teamLosses.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      count: t.losses,
    }));

    return result.sort((a, b) => b.count - a.count);
  }

  private calculateGoalsForLeaderboard(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamGoalStats[] {
    const teamGoals = new Map<string, { goalsFor: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        // Home team goals
        if (!teamGoals.has(match.homeTeamId)) {
          teamGoals.set(match.homeTeamId, { goalsFor: 0, teamName: match.homeTeam.name });
        }
        teamGoals.get(match.homeTeamId)!.goalsFor += match.homeScore;

        // Away team goals
        if (!teamGoals.has(match.awayTeamId)) {
          teamGoals.set(match.awayTeamId, { goalsFor: 0, teamName: match.awayTeam.name });
        }
        teamGoals.get(match.awayTeamId)!.goalsFor += match.awayScore;
      }
    });

    const result: TeamGoalStats[] = Array.from(teamGoals.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      goalsFor: t.goalsFor,
    }));

    return result.sort((a, b) => b.goalsFor - a.goalsFor);
  }

  private calculateGoalsAgainstLeaderboard(
    matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      homeScore: number | null;
      awayScore: number | null;
      homeTeam: { id: string; name: string };
      awayTeam: { id: string; name: string };
    }>
  ): TeamGoalStats[] {
    const teamGoalsAgainst = new Map<string, { goalsAgainst: number; teamName: string }>();

    matches.forEach((match) => {
      if (match.homeScore !== null && match.awayScore !== null) {
        // Home team goals against
        if (!teamGoalsAgainst.has(match.homeTeamId)) {
          teamGoalsAgainst.set(match.homeTeamId, { goalsAgainst: 0, teamName: match.homeTeam.name });
        }
        teamGoalsAgainst.get(match.homeTeamId)!.goalsAgainst += match.awayScore;

        // Away team goals against
        if (!teamGoalsAgainst.has(match.awayTeamId)) {
          teamGoalsAgainst.set(match.awayTeamId, { goalsAgainst: 0, teamName: match.awayTeam.name });
        }
        teamGoalsAgainst.get(match.awayTeamId)!.goalsAgainst += match.homeScore;
      }
    });

    const result: TeamGoalStats[] = Array.from(teamGoalsAgainst.values()).map((t) => ({
      teamId: t.teamName,
      teamName: t.teamName,
      goalsFor: t.goalsAgainst,
    }));

    return result.sort((a, b) => a.goalsFor - b.goalsFor);
  }

  private async getTournamentChampionAndRunnerUp(
    seasonId: string,
    simulationId?: string
  ): Promise<{ tournamentChampion: string | null; tournamentRunnerUp: string | null }> {
    if (simulationId) {
      // Get from simulation projection
      const projection = await prisma.simulationProjection.findUnique({
        where: { simulationId },
      });

      if (projection) {
        const data = projection.data as {
          knockoutBracket?: {
            final?: Array<{ winnerName?: string; homeTeamName?: string; awayTeamName?: string }>;
          };
        };

        const finalMatch = data.knockoutBracket?.final?.[0];
        const champion = finalMatch?.winnerName ?? null;
        let runnerUp: string | null = null;

        if (finalMatch && champion) {
          // Runner up is the other team in the final
          if (champion === finalMatch.homeTeamName) {
            runnerUp = finalMatch.awayTeamName ?? null;
          } else if (champion === finalMatch.awayTeamName) {
            runnerUp = finalMatch.homeTeamName ?? null;
          }
        }

        return { tournamentChampion: champion, tournamentRunnerUp: runnerUp };
      }
    }

    // For real tournament data, check if there's a final match
    const finalMatch = await prisma.match.findFirst({
      where: {
        stage: { seasonId, type: "FINAL" },
        status: "FINISHED",
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
    });

    if (finalMatch && finalMatch.homeScore !== null && finalMatch.awayScore !== null) {
      if (finalMatch.homeScore > finalMatch.awayScore) {
        return {
          tournamentChampion: finalMatch.homeTeam.name,
          tournamentRunnerUp: finalMatch.awayTeam.name,
        };
      } else if (finalMatch.awayScore > finalMatch.homeScore) {
        return {
          tournamentChampion: finalMatch.awayTeam.name,
          tournamentRunnerUp: finalMatch.homeTeam.name,
        };
      }
    }

    return { tournamentChampion: null, tournamentRunnerUp: null };
  }
}