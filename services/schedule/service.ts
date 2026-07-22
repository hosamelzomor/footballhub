import { AppError } from "@/lib/api-error";

export interface Fixture {
  homeTeamId: string;
  awayTeamId: string;
}

export class ScheduleService {
  generate(teamIds: string[]): Fixture[] {
    if (!teamIds || teamIds.length !== 4) {
      throw new AppError("VALIDATION_ERROR", "Group must contain exactly 4 teams.", 400);
    }

    if (teamIds.some(id => !id)) {
      throw new AppError("VALIDATION_ERROR", "All team IDs must be valid.", 400);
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