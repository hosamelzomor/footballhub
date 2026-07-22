/**
 * Simulation List Component
 *
 * Displays a list of user simulations with options to view, edit, and delete.
 */

"use client";

import { SimulationWithRelations } from "@/services/simulation/simulation.types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayIcon, SettingsIcon, TrashIcon, CalendarIcon, TrophyIcon } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import type { Route } from "next";

interface SimulationListProps {
  simulations: SimulationWithRelations[];
}

export function SimulationList({ simulations }: SimulationListProps) {
  const router = useRouter();

  const handleViewSimulation = (id: string) => {
    router.push(`/simulations/${id}` as Route);
  };

  const handleSettings = (id: string) => {
    router.push(`/simulations/${id}/settings` as Route);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {simulations.map((simulation) => (
        <Card key={simulation.id} className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{simulation.name}</CardTitle>
              <Badge variant={simulation.status === "ACTIVE" ? "default" : "secondary"}>
                {simulation.status.toLowerCase()}
              </Badge>
            </div>
            <CardDescription>
              <div className="flex items-center gap-2 mt-1">
                <CalendarIcon className="h-3 w-3 text-muted-foreground" />
                <span>
                  Created {format(new Date(simulation.createdAt), "MMM d, yyyy")}
                </span>
              </div>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrophyIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {simulation.ruleset.name}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                {simulation.overrides?.length || 0} match overrides
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleViewSimulation(simulation.id)}
            >
              <PlayIcon className="mr-2 h-3 w-3" />
              View
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSettings(simulation.id)}
            >
              <SettingsIcon className="mr-2 h-3 w-3" />
              Settings
            </Button>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
              <TrashIcon className="mr-2 h-3 w-3" />
              Delete
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}