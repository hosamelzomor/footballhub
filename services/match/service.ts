import { MatchRepository } from "./repository";
import { ScheduleService } from "@/services/schedule/service";

export class MatchService {
  private repository = new MatchRepository();
  private scheduler = new ScheduleService();

  async createGroupMatches(
    stageId: string,
    groupId: string,
    teamIds: string[]
  ) {
    const fixtures = this.scheduler.generate(teamIds);

    for (const fixture of fixtures) {
      await this.repository.create({
        stageId,
        groupId,
        homeTeamId: fixture.homeTeamId,
        awayTeamId: fixture.awayTeamId,
      });
    }

    return fixtures.length;
  }

  async simulate(id: string) {
    const match = await this.repository.findById(id);

    if (!match) {
      throw new Error("Match not found");
    }

    const homeScore = Math.floor(Math.random() * 6);
    const awayScore = Math.floor(Math.random() * 6);

    return this.repository.updateResult(
      id,
      homeScore,
      awayScore
    );
  }
}
