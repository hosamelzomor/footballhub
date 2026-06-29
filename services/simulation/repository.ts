import prisma from "@/lib/prisma";

export class SimulationRepository {
  async create() {

    const season = await prisma.season.findFirst({
      where: {
        isCurrent: true,
      },
    });

    if (!season) {
      throw new Error("Current season not found.");
    }

    const user = await prisma.user.upsert({
      where: {
        email: "demo@footballhub.local",
      },
      update: {},
      create: {
        name: "Demo User",
        email: "demo@footballhub.local",
        role: "ADMIN",
      },
    });

    return prisma.simulation.create({
      data: {
        name: `World Cup ${new Date().getFullYear()}`,
        userId: user.id,
        seasonId: season.id,
      },
      include: {
        user: true,
        season: true,
      },
    });
  }
}
