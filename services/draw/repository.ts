import prisma from "@/lib/prisma";

export class DrawRepository {
  async getTeams() {
    return prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }
}
