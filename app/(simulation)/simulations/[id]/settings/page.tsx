/**
 * Simulation Settings Page
 *
 * Allows users to configure simulation settings, update simulation name,
 * and manage simulation preferences.
 */

import { notFound, redirect } from "next/navigation";
import { SimulationService } from "@/services/simulation/service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeftIcon, SaveIcon } from "lucide-react";
import Link from "next/link";
import { auth } from "@/auth";
import type { Route } from "next";
import { ErrorState } from "@/components/simulation/error-state";

interface SimulationSettingsPageProps {
  params: Promise<{ id: string }>;
}

async function getSimulationData(id: string, userId: string) {
  const service = new SimulationService();

  try {
    const simulation = await service.getSimulation(id);

    if (!simulation) {
      return null;
    }

    // Verify user owns this simulation
    if (simulation.userId !== userId) {
      return null;
    }

    return simulation;
  } catch (error) {
    console.error("Error fetching simulation:", error);
    throw error;
  }
}

export default async function SimulationSettingsPage({ params }: SimulationSettingsPageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/" as Route);
    return null;
  }

  const { id } = await params;

  try {
    const simulation = await getSimulationData(id, session.user.id);

    if (!simulation) {
      notFound();
    }

    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Link href={`/simulations/${id}` as Route}>
              <Button variant="outline" size="icon">
                <ArrowLeftIcon className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Simulation Settings</h1>
              <p className="text-muted-foreground">
                Configure {simulation.name} settings
              </p>
            </div>
          </div>

          {/* Settings Form */}
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Update your simulation configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form action="/api/v1/simulation" method="POST" className="space-y-4">
                <input type="hidden" name="id" value={simulation.id} />
                <input type="hidden" name="userId" value={session.user.id} />

                <div className="space-y-2">
                  <Label htmlFor="name">Simulation Name</Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={simulation.name}
                    placeholder="Enter simulation name"
                    className="max-w-md"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tournament">Tournament</Label>
                  <Input
                    id="tournament"
                    name="tournament"
                    defaultValue={simulation.ruleset.name}
                    readOnly
                    className="max-w-md"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tournamentType">Tournament Type</Label>
                  <Input
                    id="tournamentType"
                    name="tournamentType"
                    defaultValue={simulation.ruleset.tournamentType}
                    readOnly
                    className="max-w-md"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button variant="outline" asChild>
                    <Link href={`/simulations/${id}` as Route}>Cancel</Link>
                  </Button>
                  <Button type="submit">
                    <SaveIcon className="mr-2 h-4 w-4" />
                    Save Settings
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="max-w-2xl border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>
                Permanently delete this simulation and all its data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                This action cannot be undone. All match overrides, projections, and settings will be permanently deleted.
              </p>
              <form action="/api/v1/simulation" method="POST" className="space-y-4">
                <input type="hidden" name="_method" value="DELETE" />
                <input type="hidden" name="id" value={simulation.id} />
                <input type="hidden" name="userId" value={session.user.id} />
                <Button
                  type="submit"
                  variant="destructive"
                  className="w-full sm:w-auto"
                >
                  Delete Simulation
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Failed to load simulation settings:", error);
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorState
          title="Failed to load simulation settings"
          description="We couldn't retrieve your simulation settings. Please try again later."
          retryAction={`/simulations/${id}/settings` as Route}
          backAction={`/simulations/${id}` as Route}
        />
      </div>
    );
  }
}