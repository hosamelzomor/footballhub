import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const matches = await prisma.match.findMany({
    orderBy: {
      createdAt: "asc",
    },
    include: {
      homeTeam: true,
      awayTeam: true,
      group: true,
      stage: true,
    },
  });

  return NextResponse.json({
    success: true,
    data: matches,
  });
}
