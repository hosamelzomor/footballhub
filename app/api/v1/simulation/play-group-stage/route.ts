import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { MatchService } from "@/services/match/service";

export async function POST() {
  const service = new MatchService();

  const matches = await prisma.match.findMany({
    where: {
      status: "SCHEDULED",
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  const results = [];

  for (const match of matches) {
    results.push(await service.simulate(match.id));
  }

  return NextResponse.json({
    success: true,
    played: results.length,
    data: results,
  });
}
