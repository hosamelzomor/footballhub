import { NextResponse } from "next/server";
import { SeasonService } from "@/services/season/service";

export async function GET() {
  const service = new SeasonService();
  const seasons = await service.getAll();

  return NextResponse.json(seasons);
}