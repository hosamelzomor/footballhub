/**
 * Create Simulation Page
 *
 * Form for creating new World Cup 2026 simulations with validation,
 * loading states, and error handling.
 *
 * @client - This is a client component that requires user session
 */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/simulation/loading-state";
import { ErrorState } from "@/components/simulation/error-state";
import { ArrowLeftIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { useSession } from "next-auth/react";

// Form schema for create simulation
const createSimulationFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or less"),
});

type CreateSimulationFormValues = z.infer<typeof createSimulationFormSchema>;

interface Season {
  id: string;
  name: string;
  competitionId: string;
  competition: {
    id: string;
    name: string;
  };
}

export default function CreateSimulationPage() {
  const router = useRouter();
  const session = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateSimulationFormValues>({
    resolver: zodResolver(createSimulationFormSchema),
    defaultValues: {
      name: "World Cup 2026 Simulation",
    },
  });

  useEffect(() => {
    const fetchSeasons = async () => {
      try {
        const response = await fetch("/api/v1/seasons");
        if (response.ok) {
          const data = await response.json();
          setSeasons(data);
        }
      } catch (err) {
        console.error("Failed to fetch seasons:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSeasons();
  }, []);

  const onSubmit = async (data: CreateSimulationFormValues) => {
    if (!session.data?.user?.id) {
      setError("You must be logged in to create a simulation");
      return;
    }

    // Use the first available season (World Cup 2026)
    const season = seasons[0];
    if (!season) {
      setError("No seasons available. Please contact an administrator.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/simulation/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: session.data.user.id,
          tournamentId: season.competitionId,
          seasonId: season.id,
          name: data.name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create simulation");
      }

       const result = await response.json();
       router.push(`/simulations/${result.data.id}` as Route);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create simulation");
      console.error("Error creating simulation:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingState message="Loading seasons..." />
      </div>
    );
  }

  if (isSubmitting) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingState message="Creating your simulation..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorState
          title="Failed to create simulation"
          description={error}
          retryAction="/simulations/create"
          backAction="/simulations"
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Create New Simulation</h1>
          <p className="text-muted-foreground mt-1">
            Set up your World Cup 2026 scenario
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/simulations">
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            Back to Simulations
          </Link>
        </Button>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Simulation Details</CardTitle>
          <CardDescription>
            Customize your simulation name and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Simulation Name</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Enter simulation name"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                asChild
              >
                <Link href="/simulations">Cancel</Link>
              </Button>
              <Button type="submit" className="w-full sm:w-auto">
                <PlusIcon className="mr-2 h-4 w-4" />
                Create Simulation
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}