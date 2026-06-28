import { NextResponse } from "next/server";
import { ImportRepository } from "@/services/import/repository";

export async function GET() {
  const repository = new ImportRepository();

  return NextResponse.json({
    totalTeams: await repository.countTeams(),
    teams: await repository.getTeams(),
  });
}
