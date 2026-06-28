import { NextResponse } from "next/server";
import { DrawEngine } from "@/services/engine/draw.engine";
import { TeamService } from "@/services/team/service";

export async function POST() {
  const teamService = new TeamService();

  const teams = await teamService.getAll();

  const engine = new DrawEngine();

  return NextResponse.json({
    success: true,
    groups: engine.generateGroups(teams.map((t) => t.id)),
  });
}
