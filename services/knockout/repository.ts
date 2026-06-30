import prisma from "@/lib/prisma";

export class KnockoutRepository {
  async getGroupStandings() {
    return prisma.standing.findMany({
      include: {
        group: true,
        team: true,
      },
      orderBy: [
        { groupId: "asc" },
        { points: "desc" },
        { goalDifference: "desc" },
        { goalsFor: "desc" },
      ],
    });
  }

  async getStage(type: any) {
    return prisma.stage.findFirst({
      where: { type },
    });
  }

  async clearMatches(stageId: string) {
    return prisma.match.deleteMany({
      where: { stageId },
    });
  }

  async createMatch(data: {
    stageId: string;
    homeTeamId: string;
    awayTeamId: string;
  }) {
    return prisma.match.create({
      data: {
        ...data,
        status: "SCHEDULED",
      },
    });
  }

  async getMatches(stageId: string) {
    return prisma.match.findMany({
      where: { stageId },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  async getFinishedMatches(stageId: string) {
    return prisma.match.findMany({
      where: {
        stageId,
        status: "FINISHED",
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  getWinner(match: any) {
    return match.homeScore > match.awayScore
      ? match.homeTeam
      : match.awayTeam;
  }

  getLoser(match: any) {
    return match.homeScore > match.awayScore
      ? match.awayTeam
      : match.homeTeam;
  }
}
