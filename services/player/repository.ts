import prisma from "@/lib/prisma";

export class PlayerRepository {
  async findAll() {
    return prisma.player.findMany({
      include: {
        team: true,
      },
      orderBy: {
        displayName: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.player.findUnique({
      where: {
        id,
      },
      include: {
        team: true,
      },
    });
  }
}
