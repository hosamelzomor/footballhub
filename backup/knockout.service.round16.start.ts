import { KnockoutRepository } from "./repository";
import { MatchService } from "@/services/match/service";

export class KnockoutService {
  private repository = new KnockoutRepository();
  private matchService = new MatchService();

  async generateRoundOf32() {
    const standings = await this.repository.getGroupStandings();

    const stage = await this.repository.getStage("ROUND_OF_32");

    if (!stage) {
      throw new Error("Round of 32 stage not found.");
    }

    await this.repository.clearMatches(stage.id);

    const groups = new Map<string, any[]>();

    for (const standing of standings) {
      if (!groups.has(standing.groupId!)) {
        groups.set(standing.groupId!, []);
      }

      groups.get(standing.groupId!)!.push(standing);
    }

    for (const group of groups.values()) {
      group.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference)
          return b.goalDifference - a.goalDifference;
        return b.goalsFor - a.goalsFor;
      });
    }

    const qualified: any[] = [];
    const thirdPlaces: any[] = [];

    for (const group of groups.values()) {
      qualified.push(group[0]);
      qualified.push(group[1]);

      if (group[2]) {
        thirdPlaces.push(group[2]);
      }
    }

    thirdPlaces.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference)
        return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });

    qualified.push(...thirdPlaces.slice(0, 8));

    for (let i = 0; i < qualified.length; i += 2) {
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
}
