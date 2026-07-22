import { NextRequest } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { SimulationService } from "@/services/simulation/service";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const service = new SimulationService();
  const { id } = await params;

  return apiHandler(async () => {
    return await service.getSimulationProjection(id);
  });
}
