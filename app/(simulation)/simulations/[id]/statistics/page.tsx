import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StatisticsClient } from "@/components/stats/statistics-client";
import { LoadingState } from "@/components/simulation/loading-state";
import { TournamentStatistics } from "@/services/statistics/statistics.types";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface StatisticsPageProps {
  params: Promise<{ id: string }>;
}

async function getStatisticsData(simulationId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  try {
    // Get simulation to get seasonId
    const simulationRes = await fetch(`${baseUrl}/api/v1/simulation?id=${simulationId}`, {
      cache: "no-store",
    });

    if (!simulationRes.ok) {
      if (simulationRes.status === 404) return null;
      throw new Error("Failed to fetch simulation");
    }

    const simulationResult = (await simulationRes.json()) as ApiResponse<{
      id: string;
      name: string;
      userId: string;
      tournamentId: string;
      seasonId: string;
      createdAt: string;
      updatedAt: string;
      ruleset: { name: string; tournamentType: string };
    }>;

    if (!simulationResult.success || !simulationResult.data) {
      throw new Error(simulationResult.message || "Failed to fetch simulation");
    }

    const seasonId = simulationResult.data.seasonId;

    // Get statistics
    const statsRes = await fetch(
      `${baseUrl}/api/v1/statistics?seasonId=${seasonId}&simulationId=${simulationId}`,
      { cache: "no-store" }
    );

    if (!statsRes.ok) {
      if (statsRes.status === 404) return null;
      throw new Error("Failed to fetch statistics");
    }

    const statsResult = (await statsRes.json()) as ApiResponse<TournamentStatistics>;

    if (!statsResult.success || !statsResult.data) {
      throw new Error(statsResult.message || "Failed to fetch statistics");
    }

    return {
      simulation: simulationResult.data,
      statistics: statsResult.data,
    };
  } catch (error) {
    console.error("Error fetching statistics:", error);
    throw error;
  }
}

export default async function StatisticsPage({ params }: StatisticsPageProps) {
  const { id } = await params;
  const data = await getStatisticsData(id);

  if (!data) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<LoadingState />}>
        <StatisticsClient
          simulation={data.simulation}
          statistics={data.statistics}
        />
      </Suspense>
    </div>
  );
}