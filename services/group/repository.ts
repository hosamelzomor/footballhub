import prisma from "@/lib/prisma";

export class GroupRepository {
  async findAll() {
    return prisma.group.findMany({
      include: {
        stage: true,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });
  }

  async create(data: {
    stageId: string;
    name: string;
    code: string;
    sortOrder: number;
  }) {
    return prisma.group.create({
      data,
    });
  }
}
