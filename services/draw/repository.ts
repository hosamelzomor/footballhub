import prisma from "@/lib/prisma";
import { Team } from "@prisma/client";

export class DrawRepository {
  async getTeams(): Promise<Team[]> {
    return prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }

  async getGroupStage() {
    return prisma.stage.findFirst({
      where: {
        type: "GROUP",
      },
    });
  }

  async clearGroups(stageId: string) {
    await prisma.groupTeam.deleteMany({
      where: {
        group: {
          stageId,
        },
      },
    });

    await prisma.group.deleteMany({
      where: {
        stageId,
      },
    });
  }

  async createGroup(data: {
    stageId: string;
    code: string;
    name: string;
    sortOrder: number;
  }) {
    return prisma.group.create({
      data,
    });
  }

  async addTeamToGroup(data: {
    groupId: string;
    teamId: string;
    position: number;
    pot: number;
  }) {
    return prisma.groupTeam.create({
      data,
    });
  }
}