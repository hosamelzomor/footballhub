import prisma from "@/lib/prisma";
import { StandingRepository } from "./repository";
import { StandingTableRow, TeamPerformance } from "./standing.types";
import { AppError } from "@/lib/api-error";

export class StandingService {
  private repository = new StandingRepository();

  async generate(stageId: string, seasonId: string): Promise<number> {
    if (!stageId || !seasonId) {
      throw new AppError("VALIDATION_ERROR", "Stage ID and season ID are required", 400);
    }

    await this.repository.clear(seasonId);

    const matches = await prisma.match.findMany({
      where: {
        stageId,
        status: "FINISHED",
      },
      include: {
        group: true,
      },
    });

    const table = new Map<string, StandingTableRow>();

    for (const match of matches) {
      if (!match.groupId || match.homeScore === null || match.awayScore === null) {
        continue;
      }

      const teams: TeamPerformance[] = [
        { id: match.homeTeamId, gf: match.homeScore, ga: match.awayScore },
        { id: match.awayTeamId, gf: match.awayScore, ga: match.homeScore },
      ];

      for (const team of teams) {
        if (!table.has(team.id)) {
          table.set(team.id, {
            groupId: match.groupId,
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            goalDifference: 0,
            points: 0,
          });
        }

        const row = table.get(team.id)!;

        row.played++;
        row.goalsFor += team.gf;
        row.goalsAgainst += team.ga;
        row.goalDifference = row.goalsFor - row.goalsAgainst;

        if (team.gf > team.ga) {
          row.won++;
          row.points += 3;
        } else if (team.gf === team.ga) {
          row.drawn++;
          row.points += 1;
        } else {
          row.lost++;
        }
      }
    }

    for (const [teamId, row] of table) {
      await this.repository.create({
        seasonId,
        groupId: row.groupId,
        teamId,
        played: row.played,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        goalsFor: row.goalsFor,
        goalsAgainst: row.goalsAgainst,
        goalDifference: row.goalDifference,
        points: row.points,
      });
    }

    return table.size;
  }
}