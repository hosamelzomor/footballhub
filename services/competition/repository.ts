import prisma from "@/lib/prisma";

export class CompetitionRepository {
  async findAll() {
    return prisma.competition.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }
}