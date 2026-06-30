import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { StandingService } from "@/services/standing/service";

export async function POST() {
  const stage = await prisma.stage.findFirst({
    where: {
      type: "GROUP",
    },
    include: {
      season: true,
    },
  });

  if (!stage) {
    throw new Error("Group stage not found");
  }

  const service = new StandingService();

  const count = await service.generate(
    stage.id,
    stage.seasonId
  );

  return NextResponse.json({
    success: true,
    teams: count,
  });
}
