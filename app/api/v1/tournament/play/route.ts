import { NextResponse } from "next/server";
import { TournamentService } from "@/services/tournament/service";

export async function POST() {
  const service = new TournamentService();

  const result = await service.playRoundOf32();

  return NextResponse.json({
    success: true,
    message: "Tournament engine executed successfully.",
    data: result,
  });
}
