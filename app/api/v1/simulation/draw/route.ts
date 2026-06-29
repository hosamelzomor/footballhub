import { NextResponse } from "next/server";
import { DrawService } from "@/services/draw/service";

export async function POST() {
  const service = new DrawService();

  const result = await service.generate();

  return NextResponse.json({
    success: true,
    ...result,
  });
}
