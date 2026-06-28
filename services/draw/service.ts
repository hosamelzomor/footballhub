import { DrawRepository } from "./repository";
import { DrawGroup, DrawResult } from "./types";

export class DrawService {
  private repository = new DrawRepository();

  async generate(): Promise<DrawResult> {
    const teams = await this.repository.getTeams();

    const GROUP_COUNT = 4;

    const groups: DrawGroup[] = Array.from(
      { length: GROUP_COUNT },
      (_, index) => ({
        code: String.fromCharCode(65 + index),
        teams: [],
      })
    );

    teams.forEach((team, index) => {
      groups[index % GROUP_COUNT].teams.push({
        id: team.id,
        name: team.name,
      });
    });

    return { groups };
  }
}
