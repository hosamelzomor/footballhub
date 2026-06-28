import { NextResponse } from "next/server";
import { StageService } from "@/services/stage/service";

export async function GET() {
  const service = new StageService();
  const stages = await service.getAll();

  return NextResponse.json(stages);
}