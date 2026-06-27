import { NextResponse } from "next/server";
import { CompetitionService } from "@/services/competition/service";

export async function GET() {
  const service = new CompetitionService();
  const competitions = await service.getAll();

  return NextResponse.json(competitions);
}