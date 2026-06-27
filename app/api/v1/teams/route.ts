import { NextResponse } from "next/server";
import { TeamService } from "@/services/team/service";

export async function GET() {
  const service = new TeamService();
  const teams = await service.getAll();

  return NextResponse.json(teams);
}