import prisma from "@/lib/prisma";

export class MatchRepository {
  async create(data: {
    stageId: string;
    groupId?: string;
    homeTeamId: string;
    awayTeamId: string;
    kickoff?: Date;
  }) {
    return prisma.match.create({
      data: {
        ...data,
        status: "SCHEDULED",
      },
    });
  }

  async deleteByStage(stageId: string) {
    return prisma.match.deleteMany({
      where: { stageId },
    });
  }

  async findById(id: string) {
    return prisma.match.findUnique({
      where: { id },
    });
  }

  async findByStage(stageId: string) {
    return prisma.match.findMany({
      where: { stageId },
      orderBy: { createdAt: "asc" },
    });
  }

  async findFinishedByStage(stageId: string) {
    return prisma.match.findMany({
      where: {
        stageId,
        status: "FINISHED",
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async updateResult(
    id: string,
    homeScore: number,
    awayScore: number
  ) {
    return prisma.match.update({
      where: { id },
      data: {
        homeScore,
        awayScore,
        status: "FINISHED",
      },
    });
  }
}
