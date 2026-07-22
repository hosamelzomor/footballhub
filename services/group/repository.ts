import prisma from "@/lib/prisma";
import { GroupWithStage, GroupCreateData } from "./group.types";

export class GroupRepository {
  async findAll(): Promise<GroupWithStage[]> {
    return prisma.group.findMany({
      include: {
        stage: true,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });
  }

  async create(data: GroupCreateData) {
    return prisma.group.create({
      data,
    });
  }
}