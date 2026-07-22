import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  SimulationDetailClient,
  SimulationDetailClientSimulation,
  SimulationProjection,
} from "@/components/simulation/simulation-detail-client";
import { LoadingState } from "@/components/simulation/loading-state";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface SimulationDetailPageProps {
  params: Promise<{ id: string }>;
}

async function getSimulationData(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  
  try {
    const [simulationRes, projectionRes] = await Promise.all([
      fetch(`${baseUrl}/api/v1/simulation?id=${id}`, { cache: "no-store" }),
      fetch(`${baseUrl}/api/v1/simulation/${id}/projection`, { cache: "no-store" }),
    ]);

    if (!simulationRes.ok) {
      if (simulationRes.status === 404) return null;
      throw new Error("Failed to fetch simulation");
    }

    const simulationResult = (await simulationRes.json()) as ApiResponse<SimulationDetailClientSimulation>;
    const projectionResult = projectionRes.ok
      ? ((await projectionRes.json()) as ApiResponse<SimulationProjection>)
      : null;

    if (!simulationResult.success || !simulationResult.data) {
      throw new Error(simulationResult.message || "Failed to fetch simulation");
    }

    const projectionError = projectionResult?.success === false
      ? projectionResult.message || "Failed to fetch projection"
      : undefined;

    return {
      simulation: simulationResult.data,
      projection: projectionResult?.success ? projectionResult.data ?? null : null,
      projectionError,
    };
  } catch (error) {
    console.error("Error fetching simulation:", error);
    throw error;
  }
}

export default async function SimulationDetailPage({ params }: SimulationDetailPageProps) {
  const { id } = await params;
  const data = await getSimulationData(id);

  if (!data) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<LoadingState />}>
        <SimulationDetailClient
          simulation={data.simulation}
          projection={data.projection}
          projectionError={data.projectionError}
        />
      </Suspense>
    </div>
  );
}
