import { SimulationRepository } from "./repository";
import {
  SimulationWithRelations,
  MatchOverride,
  SimulationProjection,
  GroupStandingProjection,
  TeamStanding,
  KnockoutBracket,
  KnockoutMatch,
  QualifiedTeam,
  SimulationRuleset,
  Tiebreaker,
  KnockoutStage
} from "./simulation.types";
import { AppError, NotFoundError } from "@/lib/api-error";
import { updateSimulationSchema } from "./simulation.validation";
import { MatchStatus, StageType, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { z } from "zod";

export class SimulationService {
  private repository = new SimulationRepository();

  async createSimulation(userId: string, tournamentId: string, seasonId: string, name: string) {
    if (!userId || !tournamentId || !seasonId) {
      throw new AppError("VALIDATION_ERROR", "User ID, tournament ID, and season ID are required", 400);
    }

    // Get the existing season from the database to ensure foreign key constraint
    const season = await prisma.season.findUnique({
      where: { id: seasonId },
    });

    if (!season) {
      throw new NotFoundError("Season not found");
    }

    const ruleset = this.getWorldCup2026Ruleset();

    return this.repository.createSimulation({
      userId,
      tournamentId,
      seasonId: season.id,
      name: name || "New Simulation",
      ruleset,
    });
  }

  async getSimulation(id: string) {
    if (!id) {
      throw new AppError("VALIDATION_ERROR", "Simulation ID is required", 400);
    }

    const simulation = await this.repository.findSimulationById(id);

    if (!simulation) {
      throw new NotFoundError("Simulation not found");
    }

    return simulation;
  }

  async getUserSimulations(userId: string) {
    if (!userId) {
      throw new AppError("VALIDATION_ERROR", "User ID is required", 400);
    }

    return this.repository.findUserSimulations(userId);
  }

  async addMatchOverride(simulationId: string, matchId: string, homeScore: number, awayScore: number, userId: string) {
    if (!simulationId || !matchId || homeScore === undefined || awayScore === undefined) {
      throw new AppError("VALIDATION_ERROR", "Simulation ID, match ID, and scores are required", 400);
    }

    // Check if match exists and is editable
    const match = await prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!match) {
      throw new NotFoundError("Match not found");
    }

    if (match.status === "FINISHED" || match.status === "CANCELLED") {
      throw new AppError("MATCH_NOT_EDITABLE", "Cannot override finished or cancelled matches", 400);
    }

    // Check if simulation exists
    const simulation = await this.repository.findSimulationById(simulationId);
    if (!simulation) {
      throw new NotFoundError("Simulation not found");
    }

    // Create override
    const override = await this.repository.createOverride({
      simulationId,
      matchId,
      homeScore,
      awayScore,
      userId,
    });

    // Recalculate simulation
    await this.recalculateSimulation(simulationId);

    return override;
  }

  async recalculateSimulation(simulationId: string) {
    if (!simulationId) {
      throw new AppError("VALIDATION_ERROR", "Simulation ID is required", 400);
    }

    const simulation = await this.repository.findSimulationById(simulationId);
    if (!simulation) {
      throw new NotFoundError("Simulation not found");
    }

    console.log("STEP 1 start: findOverrides");
    // Get all overrides for this simulation
    const overrides = await this.repository.findOverrides(simulationId);
    console.log("STEP 1 done: findOverrides");

    console.log("STEP 2 start: findMany(matches)");
    // Get all matches for the season
    const matches = await prisma.match.findMany({
      where: { stage: { seasonId: simulation.seasonId } },
      include: {
        homeTeam: true,
        awayTeam: true,
        group: true,
      },
    });
    console.log("STEP 2 done: findMany(matches)");

    console.log("STEP 3 start: applyOverrides");
    // Apply overrides to matches
    const mergedMatches = this.applyOverrides(matches, overrides);
    console.log("STEP 3 done: applyOverrides");

    // Calculate group standings
    console.log("STEP 4 start: calculateGroupStandings");
    const groupStandings = this.calculateGroupStandings(mergedMatches, simulation.ruleset);
    console.log("STEP 4 done: calculateGroupStandings");

    // Determine qualified teams
    console.log("STEP 5 start: determineQualifiedTeams");
    const qualifiedTeams = this.determineQualifiedTeams(groupStandings, simulation.ruleset);
    console.log("STEP 5 done: determineQualifiedTeams");

    // Generate knockout bracket
    console.log("STEP 6 start: generateKnockoutBracket");
    const knockoutBracket = this.generateKnockoutBracket(qualifiedTeams, simulation.ruleset);
    console.log("STEP 6 done: generateKnockoutBracket");

    // Create projection
    const projection: SimulationProjection = {
      id: `${simulationId}-projection`,
      simulationId,
      groupStandings,
      knockoutBracket,
      qualifiedTeams,
      topScorers: [], // TODO: Implement top scorers calculation
      lastUpdated: new Date(),
    };

    console.log("STEP 7 start: saveProjection");
    // Save projection
    await this.repository.saveProjection(simulationId, projection);
    console.log("STEP 7 done: saveProjection");

    return projection;
  }

  private applyOverrides(matches: Array<Prisma.MatchGetPayload<{
    include: {
      homeTeam: true;
      awayTeam: true;
      group: true;
    };
  }>>, overrides: MatchOverride[]) {
    const overrideMap = new Map<string, MatchOverride>();
    overrides.forEach(override => overrideMap.set(override.matchId, override));

    return matches.map(match => {
      const override = overrideMap.get(match.id);
      if (override) {
        return {
          ...match,
          homeScore: override.homeScore,
          awayScore: override.awayScore,
          status: "FINISHED" as MatchStatus,
        };
      }
      return match;
    });
  }

  private calculateGroupStandings(matches: Array<Prisma.MatchGetPayload<{
    include: {
      homeTeam: true;
      awayTeam: true;
      group: true;
    };
  }>>, ruleset: SimulationRuleset): GroupStandingProjection[] {
    const groupMap = new Map<string, TeamStanding[]>();

    // Initialize group standings
    const groups = new Set<string>();
    matches.forEach(match => {
      if (match.groupId) {
        groups.add(match.groupId);
      }
    });

    // Initialize team standings for each group
    groups.forEach(groupId => {
      groupMap.set(groupId, []);
    });

    // Process matches to calculate standings
    matches.forEach(match => {
      if (!match.groupId || match.status !== "FINISHED" || match.homeScore === null || match.awayScore === null) {
        return;
      }

      const homeTeam = match.homeTeam;
      const awayTeam = match.awayTeam;
      const groupId = match.groupId;

      // Initialize team standings if not exists
      if (!groupMap.get(groupId)!.some(t => t.teamId === homeTeam.id)) {
        groupMap.get(groupId)!.push(this.createInitialTeamStanding(homeTeam.id, homeTeam.name));
      }
      if (!groupMap.get(groupId)!.some(t => t.teamId === awayTeam.id)) {
        groupMap.get(groupId)!.push(this.createInitialTeamStanding(awayTeam.id, awayTeam.name));
      }

      // Update standings
      this.updateTeamStanding(groupMap.get(groupId)!, homeTeam.id, match.homeScore, match.awayScore);
      this.updateTeamStanding(groupMap.get(groupId)!, awayTeam.id, match.awayScore, match.homeScore);
    });

    // Sort teams within each group
    const groupStandings: GroupStandingProjection[] = [];
    groupMap.forEach((teams, groupId) => {
      const group = matches.find(m => m.groupId === groupId)?.group;
      if (group) {
        const sortedTeams = this.sortTeams(teams, ruleset.tiebreakers, matches);
        groupStandings.push({
          groupId,
          groupCode: group.code,
          groupName: group.name,
          teams: sortedTeams,
        });
      }
    });

    return groupStandings;
  }

  private createInitialTeamStanding(teamId: string, teamName: string): TeamStanding {
    return {
      teamId,
      teamName,
      position: 0,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      qualified: false,
    };
  }

  private updateTeamStanding(teams: TeamStanding[], teamId: string, goalsFor: number, goalsAgainst: number) {
    const team = teams.find(t => t.teamId === teamId);
    if (!team) return;

    team.played++;
    team.goalsFor += goalsFor;
    team.goalsAgainst += goalsAgainst;
    team.goalDifference = team.goalsFor - team.goalsAgainst;

    if (goalsFor > goalsAgainst) {
      team.won++;
      team.points += 3;
    } else if (goalsFor === goalsAgainst) {
      team.drawn++;
      team.points += 1;
    } else {
      team.lost++;
    }
  }

  private sortTeams(teams: TeamStanding[], tiebreakers: Tiebreaker[], matches: Array<Prisma.MatchGetPayload<{
    include: {
      homeTeam: true;
      awayTeam: true;
      group: true;
    };
  }>>): TeamStanding[] {
    return teams.sort((a, b) => {
      // Primary sort by points
      if (a.points !== b.points) {
        return b.points - a.points;
      }

      // Apply tiebreakers in order
      for (const tiebreaker of tiebreakers) {
        switch (tiebreaker) {
          case "GOAL_DIFFERENCE":
            if (a.goalDifference !== b.goalDifference) {
              return b.goalDifference - a.goalDifference;
            }
            break;
          case "GOALS_SCORED":
            if (a.goalsFor !== b.goalsFor) {
              return b.goalsFor - a.goalsFor;
            }
            break;
          case "HEAD_TO_HEAD":
            const headToHeadResult = this.compareHeadToHead(a, b, matches);
            if (headToHeadResult !== 0) {
              return headToHeadResult;
            }
            break;
          case "FAIR_PLAY":
            // TODO: Implement fair play tiebreaker
            break;
          case "DRAWING_OF_LOTS":
            // Random order for drawing of lots
            return Math.random() - 0.5;
        }
      }

      // If all else equal, maintain original order
      return 0;
    }).map((team, index) => ({
      ...team,
      position: index + 1,
    }));
  }

  private compareHeadToHead(teamA: TeamStanding, teamB: TeamStanding, matches: Array<Prisma.MatchGetPayload<{
    include: {
      homeTeam: true;
      awayTeam: true;
      group: true;
    };
  }>>): number {
    // Find all matches between teamA and teamB
    const headToHeadMatches = matches.filter(match =>
      (match.homeTeamId === teamA.teamId && match.awayTeamId === teamB.teamId) ||
      (match.homeTeamId === teamB.teamId && match.awayTeamId === teamA.teamId)
    );

    // Calculate head-to-head points
    let teamAPoints = 0;
    let teamBPoints = 0;

    headToHeadMatches.forEach(match => {
      if (match.status === "FINISHED" && match.homeScore !== null && match.awayScore !== null) {
        const homeTeamId = match.homeTeamId;
        const homeScore = match.homeScore;
        const awayScore = match.awayScore;

        if (homeTeamId === teamA.teamId) {
          if (homeScore > awayScore) teamAPoints += 3;
          else if (homeScore === awayScore) teamAPoints += 1;
        } else if (homeTeamId === teamB.teamId) {
          if (homeScore > awayScore) teamBPoints += 3;
          else if (homeScore === awayScore) teamBPoints += 1;
        }
      }
    });

    if (teamAPoints !== teamBPoints) {
      return teamBPoints - teamAPoints;
    }

    // If points are equal, compare goal difference in head-to-head matches
    let teamAGoalDiff = 0;
    let teamBGoalDiff = 0;

    headToHeadMatches.forEach(match => {
      if (match.status === "FINISHED" && match.homeScore !== null && match.awayScore !== null) {
        if (match.homeTeamId === teamA.teamId) {
          teamAGoalDiff += match.homeScore - match.awayScore;
          teamBGoalDiff += match.awayScore - match.homeScore;
        } else if (match.homeTeamId === teamB.teamId) {
          teamBGoalDiff += match.homeScore - match.awayScore;
          teamAGoalDiff += match.awayScore - match.homeScore;
        }
      }
    });

    if (teamAGoalDiff !== teamBGoalDiff) {
      return teamBGoalDiff - teamAGoalDiff;
    }

    // If goal difference is equal, compare goals scored in head-to-head matches
    let teamAGoalsScored = 0;
    let teamBGoalsScored = 0;

    headToHeadMatches.forEach(match => {
      if (match.status === "FINISHED" && match.homeScore !== null && match.awayScore !== null) {
        if (match.homeTeamId === teamA.teamId) {
          teamAGoalsScored += match.homeScore;
          teamBGoalsScored += match.awayScore;
        } else if (match.homeTeamId === teamB.teamId) {
          teamBGoalsScored += match.homeScore;
          teamAGoalsScored += match.awayScore;
        }
      }
    });

    if (teamAGoalsScored !== teamBGoalsScored) {
      return teamBGoalsScored - teamAGoalsScored;
    }

    return 0;
  }

  determineQualifiedTeams(groupStandings: GroupStandingProjection[], ruleset: SimulationRuleset): QualifiedTeam[] {
    const qualifiedTeams: QualifiedTeam[] = [];

    // Get group winners and runners-up (top 2 from each group)
    groupStandings.forEach(group => {
      if (group.teams.length >= 1) {
        qualifiedTeams.push(this.createQualifiedTeam(group.teams[0], group.groupId, group.groupCode, "ROUND_OF_32"));
      }
      if (group.teams.length >= 2) {
        qualifiedTeams.push(this.createQualifiedTeam(group.teams[1], group.groupId, group.groupCode, "ROUND_OF_32"));
      }
    });

    // Get best 8 third-place teams
    if (ruleset.qualificationRules.bestThirdPlace > 0) {
      const thirdPlaceTeams = groupStandings
        .map(group => {
          const team = group.teams[2];
          if (team) {
            return {
              ...team,
              groupId: group.groupId,
              groupCode: group.groupCode
            };
          }
          return undefined;
        })
        .filter(team => team !== undefined)
        .sort((a, b) => {
          // Sort by points, then goal difference, then goals scored
          if (a.points !== b.points) return b.points - a.points;
          if (a.goalDifference !== b.goalDifference) return b.goalDifference - a.goalDifference;
          return b.goalsFor - a.goalsFor;
        });

      // Select top 8 third-place teams
      for (let i = 0; i < ruleset.qualificationRules.bestThirdPlace && i < thirdPlaceTeams.length; i++) {
        qualifiedTeams.push(this.createQualifiedTeam(thirdPlaceTeams[i], thirdPlaceTeams[i].groupId, thirdPlaceTeams[i].groupCode, "ROUND_OF_32"));
      }
    }

    return qualifiedTeams;
  }

  private createQualifiedTeam(team: TeamStanding, groupId: string, groupCode: string, knockoutStage: string): QualifiedTeam {
    return {
      teamId: team.teamId,
      teamName: team.teamName,
      groupId,
      groupCode,
      position: team.position,
      knockoutStage,
    };
  }

  generateKnockoutBracket(qualifiedTeams: QualifiedTeam[], ruleset: SimulationRuleset): KnockoutBracket {
    const bracket: KnockoutBracket = {
      roundOf32: { matches: [] },
      roundOf16: { matches: [] },
      quarterFinals: { matches: [] },
      semiFinals: { matches: [] },
      thirdPlace: [],
      final: [],
    };

    // Implement FIFA World Cup 2026 Round of 32 pairing rules
    const roundOf32Matches = this.generateRoundOf32Pairings(qualifiedTeams);

    // Add matches to bracket
    bracket.roundOf32!.matches = roundOf32Matches.map((match, index) => ({
      id: `round-of-32-${index + 1}`,
      homeTeamId: match.homeTeamId,
      homeTeamName: match.homeTeamName,
      awayTeamId: match.awayTeamId,
      awayTeamName: match.awayTeamName,
      stage: "ROUND_OF_32",
      status: "SCHEDULED",
    }));

    // Simulate Round of 32 matches and generate Round of 16
    const roundOf16Matches = this.simulateKnockoutRound(bracket.roundOf32!.matches, "ROUND_OF_16");
    bracket.roundOf16!.matches = roundOf16Matches;

    // Simulate Round of 16 matches and generate Quarter Finals
    const quarterFinalMatches = this.simulateKnockoutRound(bracket.roundOf16!.matches, "QUARTER_FINAL");
    bracket.quarterFinals!.matches = quarterFinalMatches;

    // Simulate Quarter Finals and generate Semi Finals
    const semiFinalMatches = this.simulateKnockoutRound(bracket.quarterFinals!.matches, "SEMI_FINAL");
    bracket.semiFinals!.matches = semiFinalMatches;

    // Simulate Semi Finals and generate Final and Third Place match
    const { finalMatch, thirdPlaceMatch } = this.simulateSemiFinals(bracket.semiFinals!.matches);
    bracket.final = [finalMatch];
    bracket.thirdPlace = [thirdPlaceMatch];

    return bracket;
  }

  private simulateKnockoutRound(matches: KnockoutMatch[], nextStage: KnockoutStage): KnockoutMatch[] {
    const winners: Array<{teamId: string, teamName: string}> = [];

    // Simulate each match and determine winners
    matches.forEach(match => {
      const winner = this.simulateKnockoutMatch(match);
      winners.push(winner);
    });

    // Pair winners for next round
    const nextRoundMatches: KnockoutMatch[] = [];
    for (let i = 0; i < winners.length; i += 2) {
      if (i + 1 < winners.length) {
        nextRoundMatches.push({
          id: `${nextStage.toLowerCase()}-${Math.floor(i/2) + 1}`,
          homeTeamId: winners[i].teamId,
          homeTeamName: winners[i].teamName,
          awayTeamId: winners[i + 1].teamId,
          awayTeamName: winners[i + 1].teamName,
          stage: nextStage,
          status: "SCHEDULED",
        });
      }
    }

    return nextRoundMatches;
  }

  private simulateSemiFinals(matches: KnockoutMatch[]): {finalMatch: KnockoutMatch, thirdPlaceMatch: KnockoutMatch} {
    const winners: Array<{teamId: string, teamName: string}> = [];
    const losers: Array<{teamId: string, teamName: string}> = [];

    // Simulate each semi-final match
    matches.forEach(match => {
      const { winner, loser } = this.simulateKnockoutMatchWithLoser(match);
      winners.push(winner);
      losers.push(loser);
    });

    // Ensure we have exactly 2 winners for final
    if (winners.length < 2) {
      throw new Error(`Expected 2 winners for semi-finals, got ${winners.length}`);
    }

    // Ensure we have exactly 2 losers for third place match
    if (losers.length < 2) {
      throw new Error(`Expected 2 losers for third place match, got ${losers.length}`);
    }

    // Create final match
    const finalMatch: KnockoutMatch = {
      id: "final-1",
      homeTeamId: winners[0].teamId,
      homeTeamName: winners[0].teamName,
      awayTeamId: winners[1].teamId,
      awayTeamName: winners[1].teamName,
      stage: "FINAL",
      status: "SCHEDULED",
    };

    // Create third place match
    const thirdPlaceMatch: KnockoutMatch = {
      id: "third-place-1",
      homeTeamId: losers[0].teamId,
      homeTeamName: losers[0].teamName,
      awayTeamId: losers[1].teamId,
      awayTeamName: losers[1].teamName,
      stage: "THIRD_PLACE",
      status: "SCHEDULED",
    };

    return { finalMatch, thirdPlaceMatch };
  }

  private simulateKnockoutMatch(match: KnockoutMatch): {teamId: string, teamName: string} {
    // Simple simulation: 50% chance for each team to win
    const homeTeamWins = Math.random() > 0.5;

    if (homeTeamWins) {
      return {
        teamId: match.homeTeamId,
        teamName: match.homeTeamName,
      };
    } else {
      return {
        teamId: match.awayTeamId,
        teamName: match.awayTeamName,
      };
    }
  }

  private simulateKnockoutMatchWithLoser(match: KnockoutMatch): {winner: {teamId: string, teamName: string}, loser: {teamId: string, teamName: string}} {
    // Simple simulation: 50% chance for each team to win
    const homeTeamWins = Math.random() > 0.5;

    if (homeTeamWins) {
      return {
        winner: {
          teamId: match.homeTeamId,
          teamName: match.homeTeamName,
        },
        loser: {
          teamId: match.awayTeamId,
          teamName: match.awayTeamName,
        }
      };
    } else {
      return {
        winner: {
          teamId: match.awayTeamId,
          teamName: match.awayTeamName,
        },
        loser: {
          teamId: match.homeTeamId,
          teamName: match.homeTeamName,
        }
      };
    }
  }

  generateRoundOf32Pairings(qualifiedTeams: QualifiedTeam[]): Array<{homeTeamId: string, homeTeamName: string, awayTeamId: string, awayTeamName: string}> {
    // FIFA World Cup 2026 Round of 32 pairing rules:
    // 1. Group winners from groups A-F are paired with third-place teams (8 matches)
    // 2. Group winners from groups G-L are paired with runners-up (4 matches)
    // 3. Runners-up from groups A-F are paired with other runners-up (4 matches)
    // 4. No teams from the same group can meet in Round of 32

    // Separate teams by position
    const groupWinners: QualifiedTeam[] = [];
    const groupRunnersUp: QualifiedTeam[] = [];
    const thirdPlaceTeams: QualifiedTeam[] = [];

    qualifiedTeams.forEach(team => {
      if (team.position === 1) {
        groupWinners.push(team);
      } else if (team.position === 2) {
        groupRunnersUp.push(team);
      } else if (team.position === 3) {
        thirdPlaceTeams.push(team);
      }
    });

    // Sort teams by group code for consistent pairing
    groupWinners.sort((a, b) => a.groupCode.localeCompare(b.groupCode));
    groupRunnersUp.sort((a, b) => a.groupCode.localeCompare(b.groupCode));
    thirdPlaceTeams.sort((a, b) => a.groupCode.localeCompare(b.groupCode));

    const matchPairs: Array<{homeTeamId: string, homeTeamName: string, awayTeamId: string, awayTeamName: string}> = [];
    const usedTeams = new Set<string>();

    // FIFA 2026 Round of 32 pairing logic:

    // 1. Pair group winners from groups A-F vs third-place teams (8 matches total)
    // Groups A-F: winners at indices 0-5
    const winnersAF = groupWinners.filter(winner => winner.groupCode <= 'F');
    const thirdPlaceTeamsSorted = [...thirdPlaceTeams].sort((a, b) => a.groupCode.localeCompare(b.groupCode));

    // Create exactly 8 matches of winners A-F vs third-place teams
    for (const winner of winnersAF) {
      // Find a third-place team that's not from the same group
      const opponent = thirdPlaceTeamsSorted.find(t =>
        t.groupId !== winner.groupId && !usedTeams.has(t.teamId)
      );

      if (opponent) {
        matchPairs.push({
          homeTeamId: winner.teamId,
          homeTeamName: winner.teamName,
          awayTeamId: opponent.teamId,
          awayTeamName: opponent.teamName,
        });
        usedTeams.add(winner.teamId);
        usedTeams.add(opponent.teamId);
      } else {
        // If no suitable third-place team found, find any available third-place team
        const anyOpponent = thirdPlaceTeamsSorted.find(t => !usedTeams.has(t.teamId));
        if (anyOpponent) {
          matchPairs.push({
            homeTeamId: winner.teamId,
            homeTeamName: winner.teamName,
            awayTeamId: anyOpponent.teamId,
            awayTeamName: anyOpponent.teamName,
          });
          usedTeams.add(winner.teamId);
          usedTeams.add(anyOpponent.teamId);
        }
      }
    }

    // 2. Pair group winners from groups G-L vs runners-up (4 matches)
    // Groups G-L: winners at indices 6-11
    const winnersGL = groupWinners.filter(winner => winner.groupCode >= 'G');

    // Create exactly 4 matches of winners G-L vs runners-up
    for (const winner of winnersGL) {
      // Find a runner-up that's not from the same group
      const opponent = groupRunnersUp.find(r =>
        r.groupId !== winner.groupId && !usedTeams.has(r.teamId)
      );

      if (opponent) {
        matchPairs.push({
          homeTeamId: winner.teamId,
          homeTeamName: winner.teamName,
          awayTeamId: opponent.teamId,
          awayTeamName: opponent.teamName,
        });
        usedTeams.add(winner.teamId);
        usedTeams.add(opponent.teamId);
      } else {
        // If no suitable runner-up found, find any available runner-up
        const anyOpponent = groupRunnersUp.find(r => !usedTeams.has(r.teamId));
        if (anyOpponent) {
          matchPairs.push({
            homeTeamId: winner.teamId,
            homeTeamName: winner.teamName,
            awayTeamId: anyOpponent.teamId,
            awayTeamName: anyOpponent.teamName,
          });
          usedTeams.add(winner.teamId);
          usedTeams.add(anyOpponent.teamId);
        }
      }
    }

    // 3. Pair runners-up from groups A-F vs other runners-up (4 matches)
    // Get runners-up from groups A-F that haven't been used yet
    const runnersUpAF = groupRunnersUp.filter(runnerUp =>
      runnerUp.groupCode <= 'F' && !usedTeams.has(runnerUp.teamId)
    );

    // Create exactly 4 matches of runners-up vs runners-up (8 teams)
    // We need to pair the first 8 runners-up from A-F
    const runnersUpToPair = runnersUpAF.slice(0, 8);

    for (let i = 0; i < runnersUpToPair.length; i += 2) {
      if (i + 1 >= runnersUpToPair.length) break;

      const runnerUp1 = runnersUpToPair[i];
      const runnerUp2 = runnersUpToPair[i + 1];

      // Ensure they're not from the same group
      if (runnerUp1.groupId !== runnerUp2.groupId) {
        matchPairs.push({
          homeTeamId: runnerUp1.teamId,
          homeTeamName: runnerUp1.teamName,
          awayTeamId: runnerUp2.teamId,
          awayTeamName: runnerUp2.teamName,
        });
        usedTeams.add(runnerUp1.teamId);
        usedTeams.add(runnerUp2.teamId);
      } else {
        // Find a different opponent that's not from the same group
        const opponent = runnersUpToPair.find((r, idx) =>
          idx > i + 1 &&
          r.groupId !== runnerUp1.groupId &&
          !usedTeams.has(r.teamId)
        );

        if (opponent) {
          matchPairs.push({
            homeTeamId: runnerUp1.teamId,
            homeTeamName: runnerUp1.teamName,
            awayTeamId: opponent.teamId,
            awayTeamName: opponent.teamName,
          });
          usedTeams.add(runnerUp1.teamId);
          usedTeams.add(opponent.teamId);
        } else {
          // If no suitable opponent found, just pair them anyway
          matchPairs.push({
            homeTeamId: runnerUp1.teamId,
            homeTeamName: runnerUp1.teamName,
            awayTeamId: runnerUp2.teamId,
            awayTeamName: runnerUp2.teamName,
          });
          usedTeams.add(runnerUp1.teamId);
          usedTeams.add(runnerUp2.teamId);
        }
      }
    }

    // 4. Pair remaining third-place teams with remaining group winners (4 matches)
    // This ensures we create exactly 16 matches without runners-up vs runners-up pairings
    const remainingThirdPlace = thirdPlaceTeams.filter(t => !usedTeams.has(t.teamId));
    const remainingWinners = groupWinners.filter(w => !usedTeams.has(w.teamId));

    // Pair remaining third-place teams with remaining winners
    for (const thirdPlaceTeam of remainingThirdPlace) {
      if (matchPairs.length >= 16) break;

      const opponent = remainingWinners.find(w =>
        w.groupId !== thirdPlaceTeam.groupId && !usedTeams.has(w.teamId)
      ) || remainingWinners.find(w => !usedTeams.has(w.teamId));

      if (opponent) {
        matchPairs.push({
          homeTeamId: opponent.teamId,
          homeTeamName: opponent.teamName,
          awayTeamId: thirdPlaceTeam.teamId,
          awayTeamName: thirdPlaceTeam.teamName,
        });
        usedTeams.add(opponent.teamId);
        usedTeams.add(thirdPlaceTeam.teamId);
      }
    }

    // Debug: Log the pairing process
    console.log(`\n🔍 Pairing Debug:`);
    console.log(`- Initial pairings: ${matchPairs.length}`);
    console.log(`- Used teams: ${usedTeams.size}`);
    console.log(`- Remaining winners: ${groupWinners.filter(w => !usedTeams.has(w.teamId)).length}`);
    console.log(`- Remaining runners-up: ${groupRunnersUp.filter(r => !usedTeams.has(r.teamId)).length}`);
    console.log(`- Remaining third-place: ${thirdPlaceTeams.filter(t => !usedTeams.has(t.teamId)).length}`);

    // If we have exactly 16 matches, return them
    if (matchPairs.length === 16) {
      return matchPairs;
    }

    // If we still don't have 16 matches, pair remaining teams to reach exactly 16 matches
    const allRemainingTeams = [
      ...groupWinners.filter(w => !usedTeams.has(w.teamId)),
      ...groupRunnersUp.filter(r => !usedTeams.has(r.teamId)),
      ...thirdPlaceTeams.filter(t => !usedTeams.has(t.teamId))
    ];

    // Pair any remaining teams, ensuring no same-group pairings
    for (let i = 0; i < allRemainingTeams.length && matchPairs.length < 16; i++) {
      for (let j = i + 1; j < allRemainingTeams.length && matchPairs.length < 16; j++) {
        const team1 = allRemainingTeams[i];
        const team2 = allRemainingTeams[j];

        // Ensure they're not from the same group
        if (team1.groupId !== team2.groupId) {
          // Prioritize pairings that don't create runners-up vs runners-up
          if (!(team1.position === 2 && team2.position === 2)) {
            matchPairs.push({
              homeTeamId: team1.teamId,
              homeTeamName: team1.teamName,
              awayTeamId: team2.teamId,
              awayTeamName: team2.teamName,
            });
            usedTeams.add(team1.teamId);
            usedTeams.add(team2.teamId);
          }
        }
      }
    }

    // Final check: if we still don't have 16 matches, create them anyway
    if (matchPairs.length < 16) {
      for (let i = 0; i < allRemainingTeams.length && matchPairs.length < 16; i++) {
        for (let j = i + 1; j < allRemainingTeams.length && matchPairs.length < 16; j++) {
          const team1 = allRemainingTeams[i];
          const team2 = allRemainingTeams[j];

          // Skip same-group pairings
          if (team1.groupId !== team2.groupId) {
            matchPairs.push({
              homeTeamId: team1.teamId,
              homeTeamName: team1.teamName,
              awayTeamId: team2.teamId,
              awayTeamName: team2.teamName,
            });
            usedTeams.add(team1.teamId);
            usedTeams.add(team2.teamId);
          }
        }
      }
    }

    // Return exactly 16 matches
    return matchPairs.slice(0, 16);
  }

  async updateSimulation(id: string, data: z.infer<typeof updateSimulationSchema>) {
    if (!id) {
      throw new AppError("VALIDATION_ERROR", "Simulation ID is required", 400);
    }

    // Validate the input data
    const validatedData = updateSimulationSchema.parse(data);

    // Check if simulation exists
    const simulation = await this.repository.findSimulationById(id);
    if (!simulation) {
      throw new NotFoundError("Simulation not found");
    }

    // Update the simulation
    return this.repository.updateSimulationStatus(id, validatedData.status || simulation.status);
  }

  async deleteSimulation(id: string, userId: string) {
    if (!id || !userId) {
      throw new AppError("VALIDATION_ERROR", "Simulation ID and User ID are required", 400);
    }

    // Check if simulation exists and belongs to the user
    const simulation = await this.repository.findSimulationById(id);
    if (!simulation) {
      throw new NotFoundError("Simulation not found");
    }

    if (simulation.userId !== userId) {
      throw new AppError("UNAUTHORIZED", "You can only delete your own simulations", 403);
    }

    // Delete the simulation
    return prisma.simulation.delete({
      where: { id },
    });
  }

  async getSimulationProjection(simulationId: string) {
    if (!simulationId) {
      throw new AppError("VALIDATION_ERROR", "Simulation ID is required", 400);
    }

    // Check if simulation exists
    const simulation = await this.repository.findSimulationById(simulationId);
    if (!simulation) {
      throw new NotFoundError("Simulation not found");
    }

    // Get the projection
    const projection = await this.repository.getProjection(simulationId);
    if (!projection) {
      // If no projection exists, recalculate it
      return await this.recalculateSimulation(simulationId);
    }

    return projection.data;
  }

  getWorldCup2026Ruleset() {
    return {
      id: "world-cup-2026",
      name: "FIFA World Cup 2026",
      tournamentType: "WORLD_CUP",
      groupCount: 12,
      teamsPerGroup: 4,
      qualificationRules: {
        groupWinners: 12,
        groupRunnersUp: 12,
        bestThirdPlace: 8,
      },
      tiebreakers: ["POINTS", "GOAL_DIFFERENCE", "GOALS_SCORED", "HEAD_TO_HEAD", "FAIR_PLAY", "DRAWING_OF_LOTS"],
      knockoutStages: ["ROUND_OF_32", "ROUND_OF_16", "QUARTER_FINAL", "SEMI_FINAL", "THIRD_PLACE", "FINAL"],
    };
  }
}
