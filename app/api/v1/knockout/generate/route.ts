import { NextResponse } from "next/server";
import { KnockoutService } from "@/services/knockout/service";

export async function POST() {
  const service = new KnockoutService();

  const result = await service.generateRoundOf32();

  return NextResponse.json({
    success: true,
    ...result,
  });
}
