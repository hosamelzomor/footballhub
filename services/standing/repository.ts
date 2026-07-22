import prisma from "@/lib/prisma";
import { StandingCreateData } from "./standing.types";

export class StandingRepository {
  async clear(seasonId: string) {
    return prisma.standing.deleteMany({
      where: {
        seasonId,
      },
    });
  }

  async create(data: StandingCreateData) {
    return prisma.standing.create({
      data,
    });
  }
}