import prisma from "@/lib/prisma";

export class ImportRepository {
  async getTeams() {
    return prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }

  async countTeams() {
    return prisma.team.count();
  }
}
