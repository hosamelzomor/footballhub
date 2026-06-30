import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const standings = await prisma.standing.findMany({
    include: {
      team: true,
      group: true,
    },
    orderBy: [
      { groupId: "asc" },
      { points: "desc" },
      { goalDifference: "desc" },
      { goalsFor: "desc" },
    ],
  });

  return NextResponse.json({
    success: true,
    data: standings,
  });
}
