import prisma from "@/lib/prisma";

export class TeamRepository {
  async findAll() {
    return prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }
}