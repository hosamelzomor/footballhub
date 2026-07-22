import prisma from "@/lib/prisma";
import { MatchWithRelations, MatchCreateData } from "./match.types";
import { NotFoundError } from "@/lib/api-error";

export class MatchRepository {
  async create(data: MatchCreateData) {
    return prisma.match.create({
      data: {
        ...data,
        status: "SCHEDULED",
      },
    });
  }

  async deleteByStage(stageId: string) {
    return prisma.match.deleteMany({
      where: { stageId },
    });
  }

  async findById(id: string): Promise<MatchWithRelations | null> {
    return prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
    });
  }

  async findByStage(stageId: string): Promise<MatchWithRelations[]> {
    return prisma.match.findMany({
      where: { stageId },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async findFinishedByStage(stageId: string): Promise<MatchWithRelations[]> {
    return prisma.match.findMany({
      where: {
        stageId,
        status: "FINISHED",
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async updateResult(
    id: string,
    homeScore: number,
    awayScore: number
  ) {
    return prisma.match.update({
      where: { id },
      data: {
        homeScore,
        awayScore,
        status: "FINISHED",
      },
    });
  }
}