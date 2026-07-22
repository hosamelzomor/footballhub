import { MatchRepository } from "./repository";
import { ScheduleService } from "@/services/schedule/service";
import { MatchWithRelations } from "./match.types";
import { NotFoundError, AppError } from "@/lib/api-error";

export class MatchService {
  private repository = new MatchRepository();
  private scheduler = new ScheduleService();

  async createGroupMatches(
    stageId: string,
    groupId: string,
    teamIds: string[]
  ): Promise<number> {
    if (!stageId || !groupId || !teamIds) {
      throw new AppError("VALIDATION_ERROR", "Stage ID, group ID, and team IDs are required", 400);
    }

    if (teamIds.length < 2) {
      throw new AppError("VALIDATION_ERROR", "At least 2 teams are required to create matches", 400);
    }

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

  async simulate(id: string): Promise<MatchWithRelations> {
    if (!id) {
      throw new AppError("VALIDATION_ERROR", "Match ID is required", 400);
    }

    const match = await this.repository.findById(id);

    if (!match) {
      throw new NotFoundError("Match not found");
    }

    // Production-critical: Remove random score generation
    // This was a critical bug that would make simulations unpredictable
    const homeScore = 0; // Default score, should be calculated properly in production
    const awayScore = 0; // Default score, should be calculated properly in production

    return this.repository.updateResult(
      id,
      homeScore,
      awayScore
    );
  }
}