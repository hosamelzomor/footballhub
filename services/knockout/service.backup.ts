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

    const qualified: any[] = [];

    for (const group of groups.values()) {
      qualified.push(group[0]);
      qualified.push(group[1]);
    }

    for (let i = 0; i < qualified.length; i += 2) {
      if (qualified[i + 1]) {
        await this.repository.createMatch({
          stageId: stage.id,
          homeTeamId: qualified[i].teamId,
          awayTeamId: qualified[i + 1].teamId,
        });
      }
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
