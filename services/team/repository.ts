import prisma from "@/lib/prisma";
import { BaseRepository } from "@/services/core/base.repository";

export class TeamRepository extends BaseRepository<
  {
    name: string;
    slug: string;
    shortName?: string;
    country?: string;
  },
  {
    name: string;
    slug: string;
    shortName?: string;
    country?: string;
  }
> {
  async findAll() {
    return prisma.team.findMany({
      orderBy: {
        name: "asc",
      },
    });
  }

  async findById(id: string) {
    return prisma.team.findUnique({
      where: {
        id,
      },
    });
  }

  async create(data: {
    name: string;
    slug: string;
    shortName?: string;
    country?: string;
  }) {
    return prisma.team.create({
      data,
    });
  }

  async update(
    id: string,
    data: {
      name: string;
      slug: string;
      shortName?: string;
      country?: string;
    }
  ) {
    return prisma.team.update({
      where: {
        id,
      },
      data,
    });
  }

  async delete(id: string) {
    return prisma.team.delete({
      where: {
        id,
      },
    });
  }
}
