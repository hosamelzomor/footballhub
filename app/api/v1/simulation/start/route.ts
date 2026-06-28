import { NextRequest } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { SimulationService } from "@/services/simulation/service";

export async function POST(request: NextRequest) {
  const service = new SimulationService();

  return apiHandler(async () => {
    return await service.start();
  });
}
