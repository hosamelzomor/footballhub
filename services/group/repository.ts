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
}