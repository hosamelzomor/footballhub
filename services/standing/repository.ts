import prisma from "@/lib/prisma";

export class StandingRepository {
  async clear(seasonId: string) {
    return prisma.standing.deleteMany({
      where: {
        seasonId,
      },
    });
  }

  async create(data: {
    seasonId: string;
    groupId: string;
    teamId: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
  }) {
    return prisma.standing.create({
      data,
    });
  }
}
