import prisma from "@/lib/prisma";

export class SimulationRepository {
  async create() {
    return prisma.simulation.create({
      data: {
        name: `World Cup ${new Date().getFullYear()}`,
        userId: "demo-user",
        season: {
          create: {
            name: "FIFA World Cup 2026",
            year: 2026,
          },
        },
      },
      include: {
        season: true,
      },
    });
  }
}
