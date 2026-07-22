import { NextRequest } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { SimulationService } from "@/services/simulation/service";
import { parseJsonRequest } from "@/lib/validation";
import { listSimulationsQuerySchema, getSimulationQuerySchema, updateSimulationSchema } from "@/services/simulation/simulation.validation";

export async function GET(request: NextRequest) {
  const service = new SimulationService();
  const { searchParams } = new URL(request.url);

  // Check if this is a request for a specific simulation
  if (searchParams.has('id')) {
    const query = getSimulationQuerySchema.parse({
      id: searchParams.get('id')
    });

    return apiHandler(async () => {
      return await service.getSimulation(query.id);
    });
  }

  // Otherwise, list simulations for a user
  const query = listSimulationsQuerySchema.parse({
    userId: searchParams.get('userId')
  });

  return apiHandler(async () => {
    return await service.getUserSimulations(query.userId);
  });
}

export async function PUT(request: NextRequest) {
  const service = new SimulationService();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    throw new Error("Simulation ID is required");
  }

  const data = await parseJsonRequest(request, updateSimulationSchema);

  return apiHandler(async () => {
    // Update simulation logic will be implemented in the service
    return await service.updateSimulation(id, data);
  });
}

export async function DELETE(request: NextRequest) {
  const service = new SimulationService();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const userId = searchParams.get('userId');

  if (!id || !userId) {
    throw new Error("Simulation ID and User ID are required");
  }

  return apiHandler(async () => {
    return await service.deleteSimulation(id, userId);
  });
}