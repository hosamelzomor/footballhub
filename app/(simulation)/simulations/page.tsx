/**
 * Simulation Dashboard Page
 *
 * Main entry point for the Simulation UI, displaying all user simulations
 * with options to create new simulations, view existing ones, and access
 * simulation features.
 */

import { SimulationService } from "@/services/simulation/service";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { SimulationList } from "@/components/simulation/simulation-list";
import { EmptyState } from "@/components/simulation/empty-state";
import { ErrorState } from "@/components/simulation/error-state";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import type { Route } from "next";

export default async function SimulationDashboardPage() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      redirect("/" as Route);
      return null;
    }

    const service = new SimulationService();
    const simulations = await service.getUserSimulations(session.user.id);

    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">World Cup 2026 Simulator</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your tournament simulations
            </p>
          </div>
          <Button asChild>
            <Link href={"/simulations/create" as Route}>
              <PlusIcon className="mr-2 h-4 w-4" />
              New Simulation
            </Link>
          </Button>
        </div>

        {simulations.length === 0 ? (
          <EmptyState
            title="No simulations yet"
            description="Create your first simulation to explore different World Cup 2026 scenarios"
            action={
              <Button asChild>
                <Link href={"/simulations/create" as Route}>
                  <PlusIcon className="mr-2 h-4 w-4" />
                  Create Simulation
                </Link>
              </Button>
            }
          />
        ) : (
          <SimulationList simulations={simulations} />
        )}
      </div>
    );
   } catch (error) {
     console.error("Failed to load simulations:", error);
     console.log("ORIGINAL ERROR:", error);
     return (
       <div className="container mx-auto px-4 py-8">
         <ErrorState
           title="Failed to load simulations"
           description="We couldn't retrieve your simulations. Please try again later."
           retryAction={"/simulations" as Route}
           backAction={"/" as Route}
         />
       </div>
     );
   }
}