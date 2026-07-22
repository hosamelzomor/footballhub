import { KnockoutRepository } from "./repository";
import { MatchService } from "@/services/match/service";
import { AppError, NotFoundError } from "@/lib/api-error";
import { GroupStandingWithRelations, QualifiedTeam, KnockoutGenerationResult, KnockoutStageType } from "./knockout.types";

export class KnockoutService {
  private repository = new KnockoutRepository();
  private matchService = new MatchService();

  async generateRoundOf32(): Promise<KnockoutGenerationResult> {
    const standings = await this.repository.getGroupStandings();

    if (!standings || standings.length === 0) {
      throw new AppError("NO_STANDINGS", "No group standings available", 400);
    }

    const stage = await this.repository.getStage("ROUND_OF_32");

    if (!stage) {
      throw new NotFoundError("Round of 32 stage not found.");
    }

    await this.repository.clearMatches(stage.id);

    const groups = new Map<string, GroupStandingWithRelations[]>();

    for (const standing of standings) {
      if (!standing.groupId) continue;

      if (!groups.has(standing.groupId)) {
        groups.set(standing.groupId, []);
      }

      groups.get(standing.groupId)!.push(standing);
    }

    for (const group of groups.values()) {
      group.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference)
          return b.goalDifference - a.goalDifference;
        return b.goalsFor - a.goalsFor;
      });
    }

    const qualified: QualifiedTeam[] = [];
    const thirdPlaces: QualifiedTeam[] = [];

    for (const group of groups.values()) {
      if (group.length >= 1) {
        qualified.push({
          teamId: group[0].teamId,
          points: group[0].points,
          goalDifference: group[0].goalDifference,
          goalsFor: group[0].goalsFor,
          groupId: group[0].groupId
        });
      }

      if (group.length >= 2) {
        qualified.push({
          teamId: group[1].teamId,
          points: group[1].points,
          goalDifference: group[1].goalDifference,
          goalsFor: group[1].goalsFor,
          groupId: group[1].groupId
        });
      }

      if (group.length >= 3) {
        thirdPlaces.push({
          teamId: group[2].teamId,
          points: group[2].points,
          goalDifference: group[2].goalDifference,
          goalsFor: group[2].goalsFor,
          groupId: group[2].groupId
        });
      }
    }

    thirdPlaces.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference)
        return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });

    qualified.push(...thirdPlaces.slice(0, 8));

    // Validate we have enough teams
    if (qualified.length < 32) {
      throw new AppError("INSUFFICIENT_TEAMS", `Expected at least 32 teams, got ${qualified.length}`, 400);
    }

    for (let i = 0; i < qualified.length; i += 2) {
      if (i + 1 >= qualified.length) {
        throw new AppError("TEAM_PAIRING_ERROR", "Cannot pair teams: odd number of qualified teams", 400);
      }

      await this.repository.createMatch({
        stageId: stage.id,
        homeTeamId: qualified[i].teamId,
        awayTeamId: qualified[i + 1].teamId,
      });
    }

    const matches = await this.repository.getMatches(stage.id);

    for (const match of matches) {
      await this.matchService.simulate(match.id);
    }

    return {
      qualified: qualified.length,
      simulated: matches.length,
    };
  }

  async generateRoundOf16(): Promise<KnockoutGenerationResult> {
    const previousStage = await this.repository.getStage("ROUND_OF_32");
    const currentStage = await this.repository.getStage("ROUND_OF_16");

    if (!previousStage) {
      throw new NotFoundError("Round of 32 stage not found.");
    }
    if (!currentStage) {
      throw new NotFoundError("Round of 16 stage not found.");
    }

    await this.repository.clearMatches(currentStage.id);

    const previousMatches = await this.repository.getFinishedMatches(previousStage.id);
    if (previousMatches.length !== 16) {
      throw new AppError("INVALID_MATCH_COUNT", `Expected 16 matches in Round of 32, got ${previousMatches.length}`, 400);
    }

    // Create Round of 16 matches (8 matches)
    for (let i = 0; i < previousMatches.length; i += 2) {
      if (i + 1 >= previousMatches.length) {
        throw new AppError("MATCH_PAIRING_ERROR", "Cannot pair matches: odd number of previous matches", 400);
      }

      const homeTeam = this.repository.getWinner(previousMatches[i]);
      const awayTeam = this.repository.getWinner(previousMatches[i + 1]);

      await this.repository.createMatch({
        stageId: currentStage.id,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
      });
    }

    const matches = await this.repository.getMatches(currentStage.id);

    for (const match of matches) {
      await this.matchService.simulate(match.id);
    }

    return {
      qualified: matches.length * 2,
      simulated: matches.length,
    };
  }

  async generateQuarterfinals(): Promise<KnockoutGenerationResult> {
    const previousStage = await this.repository.getStage("ROUND_OF_16");
    const currentStage = await this.repository.getStage("QUARTER_FINAL");

    if (!previousStage) {
      throw new NotFoundError("Round of 16 stage not found.");
    }
    if (!currentStage) {
      throw new NotFoundError("Quarterfinals stage not found.");
    }

    await this.repository.clearMatches(currentStage.id);

    const previousMatches = await this.repository.getFinishedMatches(previousStage.id);
    if (previousMatches.length !== 8) {
      throw new AppError("INVALID_MATCH_COUNT", `Expected 8 matches in Round of 16, got ${previousMatches.length}`, 400);
    }

    // Create Quarterfinal matches (4 matches)
    for (let i = 0; i < previousMatches.length; i += 2) {
      if (i + 1 >= previousMatches.length) {
        throw new AppError("MATCH_PAIRING_ERROR", "Cannot pair matches: odd number of previous matches", 400);
      }

      const homeTeam = this.repository.getWinner(previousMatches[i]);
      const awayTeam = this.repository.getWinner(previousMatches[i + 1]);

      await this.repository.createMatch({
        stageId: currentStage.id,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
      });
    }

    const matches = await this.repository.getMatches(currentStage.id);

    for (const match of matches) {
      await this.matchService.simulate(match.id);
    }

    return {
      qualified: matches.length * 2,
      simulated: matches.length,
    };
  }

  async generateSemifinals(): Promise<KnockoutGenerationResult> {
    const previousStage = await this.repository.getStage("QUARTER_FINAL");
    const currentStage = await this.repository.getStage("SEMI_FINAL");

    if (!previousStage) {
      throw new NotFoundError("Quarterfinals stage not found.");
    }
    if (!currentStage) {
      throw new NotFoundError("Semifinals stage not found.");
    }

    await this.repository.clearMatches(currentStage.id);

    const previousMatches = await this.repository.getFinishedMatches(previousStage.id);
    if (previousMatches.length !== 4) {
      throw new AppError("INVALID_MATCH_COUNT", `Expected 4 matches in Quarterfinals, got ${previousMatches.length}`, 400);
    }

    // Create Semifinal matches (2 matches)
    for (let i = 0; i < previousMatches.length; i += 2) {
      if (i + 1 >= previousMatches.length) {
        throw new AppError("MATCH_PAIRING_ERROR", "Cannot pair matches: odd number of previous matches", 400);
      }

      const homeTeam = this.repository.getWinner(previousMatches[i]);
      const awayTeam = this.repository.getWinner(previousMatches[i + 1]);

      await this.repository.createMatch({
        stageId: currentStage.id,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
      });
    }

    const matches = await this.repository.getMatches(currentStage.id);

    for (const match of matches) {
      await this.matchService.simulate(match.id);
    }

    return {
      qualified: matches.length * 2,
      simulated: matches.length,
    };
  }

  async generateFinal(): Promise<KnockoutGenerationResult> {
    const previousStage = await this.repository.getStage("SEMI_FINAL");
    const currentStage = await this.repository.getStage("FINAL");

    if (!previousStage) {
      throw new NotFoundError("Semifinals stage not found.");
    }
    if (!currentStage) {
      throw new NotFoundError("Final stage not found.");
    }

    await this.repository.clearMatches(currentStage.id);

    const previousMatches = await this.repository.getFinishedMatches(previousStage.id);
    if (previousMatches.length !== 2) {
      throw new AppError("INVALID_MATCH_COUNT", `Expected 2 matches in Semifinals, got ${previousMatches.length}`, 400);
    }

    // Create Final match (1 match)
    const homeTeam = this.repository.getWinner(previousMatches[0]);
    const awayTeam = this.repository.getWinner(previousMatches[1]);

    await this.repository.createMatch({
      stageId: currentStage.id,
      homeTeamId: homeTeam.id,
      awayTeamId: awayTeam.id,
    });

    const matches = await this.repository.getMatches(currentStage.id);

    for (const match of matches) {
      await this.matchService.simulate(match.id);
    }

    return {
      qualified: matches.length * 2,
      simulated: matches.length,
    };
  }
}