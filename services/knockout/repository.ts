import prisma from "@/lib/prisma";
import { KnockoutMatchWithRelations } from "./knockout.types";

export class KnockoutRepository {
  async getGroupStandings() {
    return prisma.standing.findMany({
      include: {
        group: true,
        team: true,
      },
      orderBy: [
        { groupId: "asc" },
        { points: "desc" },
        { goalDifference: "desc" },
        { goalsFor: "desc" },
      ],
    });
  }

  async getStage(type: "ROUND_OF_32" | "ROUND_OF_16" | "QUARTER_FINAL" | "SEMI_FINAL" | "FINAL" | "THIRD_PLACE") {
    return prisma.stage.findFirst({
      where: { type },
    });
  }

  async clearMatches(stageId: string) {
    return prisma.match.deleteMany({
      where: { stageId },
    });
  }

  async createMatch(data: {
    stageId: string;
    homeTeamId: string;
    awayTeamId: string;
  }) {
    return prisma.match.create({
      data: {
        ...data,
        status: "SCHEDULED",
      },
    });
  }

  async getMatches(stageId: string): Promise<KnockoutMatchWithRelations[]> {
    return prisma.match.findMany({
      where: { stageId },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  async getFinishedMatches(stageId: string): Promise<KnockoutMatchWithRelations[]> {
    return prisma.match.findMany({
      where: {
        stageId,
        status: "FINISHED",
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  getWinner(match: KnockoutMatchWithRelations) {
    if (match.homeScore === null || match.awayScore === null) {
      throw new Error("Match scores are not available");
    }
    return match.homeScore > match.awayScore
      ? match.homeTeam
      : match.awayTeam;
  }

  getLoser(match: KnockoutMatchWithRelations) {
    if (match.homeScore === null || match.awayScore === null) {
      throw new Error("Match scores are not available");
    }
    return match.homeScore > match.awayScore
      ? match.awayTeam
      : match.homeTeam;
  }
}