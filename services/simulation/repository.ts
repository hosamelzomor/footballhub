import prisma from "@/lib/prisma";
import { SimulationWithRelations, MatchOverride, SimulationProjection } from "./simulation.types";

export class SimulationRepository {
  async createSimulation(data: {
    userId: string;
    tournamentId: string;
    seasonId: string;
    name: string;
    ruleset: any;
  }) {
    return prisma.simulation.create({
      data: {
        userId: data.userId,
        tournamentId: data.tournamentId,
        seasonId: data.seasonId,
        name: data.name,
        status: "ACTIVE",
        ruleset: data.ruleset,
      },
    }) as any;
  }

  async findSimulationById(id: string): Promise<SimulationWithRelations | null> {
    const result = await prisma.simulation.findUnique({
      where: { id },
      include: {
        overrides: true,
        projection: true,
      },
    });

    return result as any;
  }

  async findUserSimulations(userId: string) {
    return await prisma.simulation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    }) as any;
  }

  async createOverride(data: {
    simulationId: string;
    matchId: string;
    homeScore: number;
    awayScore: number;
    userId: string;
  }) {
    return prisma.matchOverride.create({
      data: {
        simulationId: data.simulationId,
        matchId: data.matchId,
        homeScore: data.homeScore,
        awayScore: data.awayScore,
        userId: data.userId,
      },
    }) as any;
  }

  async findOverrides(simulationId: string): Promise<MatchOverride[]> {
    return prisma.matchOverride.findMany({
      where: { simulationId },
    }) as any;
  }

  async updateSimulationStatus(id: string, status: "ACTIVE" | "COMPLETED" | "ARCHIVED") {
    return prisma.simulation.update({
      where: { id },
      data: { status: status as any },
    }) as any;
  }

  async saveProjection(simulationId: string, projection: any) {
    return prisma.simulationProjection.upsert({
      where: { simulationId },
      create: {
        simulationId,
        data: projection,
        lastUpdated: new Date(),
      },
      update: {
        data: projection,
        lastUpdated: new Date(),
      },
    }) as any;
  }

  async getProjection(simulationId: string) {
    return prisma.simulationProjection.findUnique({
      where: { simulationId },
    }) as any;
  }
}