import { NextRequest } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { SimulationService } from "@/services/simulation/service";
import { parseJsonRequest } from "@/lib/validation";
import { addMatchOverrideSchema } from "@/services/simulation/simulation.validation";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const service = new SimulationService();
  const { id } = await params;
  const data = await parseJsonRequest(request, addMatchOverrideSchema);

  return apiHandler(async () => {
    return await service.addMatchOverride(
      id,
      data.matchId,
      data.homeScore,
      data.awayScore,
      data.userId
    );
  });
}
