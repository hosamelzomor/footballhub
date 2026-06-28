import prisma from "@/lib/prisma";

export class StageRepository {
  async findAll() {
    return prisma.stage.findMany({
      include: {
        season: true,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });
  }
}