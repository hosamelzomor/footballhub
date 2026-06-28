import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DrawEngine } from "@/services/engine/draw.engine";

export async function POST() {
  const teams = await prisma.team.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const engine = new DrawEngine();

  return NextResponse.json({
    success: true,
    groups: engine.generateGroups(teams.map(t => t.id)),
  });
}
