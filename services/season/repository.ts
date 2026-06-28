import prisma from "@/lib/prisma";

export class SeasonRepository {
  async findAll() {
    return prisma.season.findMany({
      include: {
        competition: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }
}