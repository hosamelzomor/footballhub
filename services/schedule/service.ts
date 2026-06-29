export interface Fixture {
  homeTeamId: string;
  awayTeamId: string;
}

export class ScheduleService {
  generate(teamIds: string[]): Fixture[] {
    if (teamIds.length !== 4) {
      throw new Error("Group must contain exactly 4 teams.");
    }

    return [
      { homeTeamId: teamIds[0], awayTeamId: teamIds[1] },
      { homeTeamId: teamIds[2], awayTeamId: teamIds[3] },

      { homeTeamId: teamIds[0], awayTeamId: teamIds[2] },
      { homeTeamId: teamIds[1], awayTeamId: teamIds[3] },

      { homeTeamId: teamIds[0], awayTeamId: teamIds[3] },
      { homeTeamId: teamIds[1], awayTeamId: teamIds[2] },
    ];
  }
}
