import { NextRequest } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { StatisticsService } from "@/services/statistics/service";
import { z } from "zod";

const getStatisticsQuerySchema = z.object({
  seasonId: z.string().optional(),
  simulationId: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const service = new StatisticsService();
  const { searchParams } = new URL(request.url);

  const query = getStatisticsQuerySchema.parse({
    seasonId: searchParams.get('seasonId'),
    simulationId: searchParams.get('simulationId'),
  });

  if (!query.seasonId) {
    return apiHandler(async () => {
      throw new Error("Season ID is required");
    });
  }

  return apiHandler(async () => {
    return await service.getTournamentStatistics({
      seasonId: query.seasonId!,
      simulationId: query.simulationId,
    });
  });
}