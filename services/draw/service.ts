import { DrawRepository } from "./repository";
import { DrawGroup, DrawResult } from "./types";
import { MatchService } from "@/services/match/service";
import { NotFoundError } from "@/lib/api-error";

export class DrawService {
  private repository = new DrawRepository();
  private matchService = new MatchService();

  async generate(): Promise<DrawResult> {
    const teams = await this.repository.getTeams();

    const groupStage = await this.repository.getGroupStage();

    if (!groupStage) {
      throw new NotFoundError("Group stage not found.");
    }

    const GROUP_COUNT = Math.ceil(teams.length / 4);

    await this.repository.clearGroups(groupStage.id);

    const groups: DrawGroup[] = [];

    for (let i = 0; i < GROUP_COUNT; i++) {
      const code = String.fromCharCode(65 + i);

      const group = await this.repository.createGroup({
        stageId: groupStage.id,
        code,
        name: `Group ${code}`,
        sortOrder: i + 1,
      });

      groups.push({
        id: group.id,
        code: group.code,
        name: group.name,
        sortOrder: group.sortOrder,
        teams: [],
      });
    }

    teams.forEach((team, index) => {
      const groupIndex = index % GROUP_COUNT;

      groups[groupIndex].teams.push({
        id: team.id,
        name: team.name,
        shortName: team.shortName ?? null,
        country: team.country ?? null,
      });
    });

    for (const group of groups) {
      if (!group.id) continue;

      for (let i = 0; i < group.teams.length; i++) {
        await this.repository.addTeamToGroup({
          groupId: group.id,
          teamId: group.teams[i].id,
          position: i + 1,
          pot: 1,
        });
      }

      if (group.teams.length === 4) {
        await this.matchService.createGroupMatches(
          groupStage.id,
          group.id,
          group.teams.map((t) => t.id)
        );
      }
    }

    return { groups };
  }
}