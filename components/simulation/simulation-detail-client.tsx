"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Calendar, Crown, Trophy, Users, Zap, Shuffle, Loader2 } from "lucide-react";
import Link from "next/link";
import { GroupStandingsTable } from "@/components/standings/group-standings-table";
import { KnockoutBracketView } from "@/components/bracket/knockout-bracket-view";
import { EmptyState } from "./empty-state";
import { MatchOverrideUI } from "./match-override-ui";

export interface SimulationDetailClientSimulation {
    id: string;
    name: string;
    userId: string;
    tournamentId: string;
    seasonId: string;
    createdAt: string;
    updatedAt: string;
    ruleset: {
      name: string;
      tournamentType: string;
    };
}

interface SimulationDetailClientProps {
  simulation: SimulationDetailClientSimulation;
  projection: SimulationProjection | null;
  projectionError?: string;
}

interface TeamStanding {
  teamId: string;
  teamName: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  qualified: boolean;
  knockoutStage?: string;
}

interface GroupStandingProjection {
  groupId: string;
  groupCode: string;
  groupName: string;
  teams: TeamStanding[];
}

interface KnockoutMatch {
  id: string;
  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;
  homeScore?: number;
  awayScore?: number;
  winnerId?: string;
  winnerName?: string;
  stage: string;
  status: "SCHEDULED" | "FINISHED";
}

interface KnockoutBracket {
  roundOf32?: { matches: KnockoutMatch[] };
  roundOf16?: { matches: KnockoutMatch[] };
  quarterFinals?: { matches: KnockoutMatch[] };
  semiFinals?: { matches: KnockoutMatch[] };
  thirdPlace?: KnockoutMatch[];
  final?: KnockoutMatch[];
}

interface QualifiedTeam {
  teamId: string;
  teamName: string;
  groupCode: string;
  position: number;
  knockoutStage: string;
}

export interface SimulationProjection {
  groupStandings: GroupStandingProjection[];
  knockoutBracket?: KnockoutBracket;
  qualifiedTeams: QualifiedTeam[];
  lastUpdated?: string;
}

function hasBracketMatches(bracket?: KnockoutBracket): boolean {
  return Boolean(
    bracket?.roundOf32?.matches.length ||
      bracket?.roundOf16?.matches.length ||
      bracket?.quarterFinals?.matches.length ||
      bracket?.semiFinals?.matches.length ||
      bracket?.thirdPlace?.length ||
      bracket?.final?.length,
  );
}

function getProjectedChampion(bracket?: KnockoutBracket): string | null {
  return bracket?.final?.find((match) => match.winnerName)?.winnerName ?? null;
}

function getCompletedProjectedMatches(bracket?: KnockoutBracket): number {
  const rounds = [
    bracket?.roundOf32?.matches,
    bracket?.roundOf16?.matches,
    bracket?.quarterFinals?.matches,
    bracket?.semiFinals?.matches,
    bracket?.thirdPlace,
    bracket?.final,
  ];

  return rounds.flatMap((matches) => matches ?? []).filter((match) => match.status === "FINISHED").length;
}

function isChangedByProjection(team: TeamStanding | QualifiedTeam): boolean {
  return Boolean("knockoutStage" in team && team.knockoutStage);
}

export function SimulationDetailClient({ simulation, projection, projectionError }: SimulationDetailClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [isGeneratingDraw, setIsGeneratingDraw] = useState(false);
  const [drawError, setDrawError] = useState<string | null>(null);

  const groupStandings = projection?.groupStandings ?? [];
  const qualifiedTeams = projection?.qualifiedTeams ?? [];
  const hasProjection = Boolean(projection);
  const hasKnockoutBracket = hasBracketMatches(projection?.knockoutBracket);
  const projectedChampion = getProjectedChampion(projection?.knockoutBracket);
  const projectedMatchCount = getCompletedProjectedMatches(projection?.knockoutBracket);

  const handleGenerateDraw = async () => {
    console.log("Generate Draw clicked");
    console.log("simulation.id:", simulation.id);
    setIsGeneratingDraw(true);
    setDrawError(null);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
      console.log("Before fetch");
      console.log("Fetch URL:", `${baseUrl}/api/v1/simulation/draw`);
      const response = await fetch(`${baseUrl}/api/v1/simulation/draw`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ simulationId: simulation.id }),
      });
      console.log("After fetch");

      console.log("Response status:", response.status);
      const result = await response.json();
      console.log("Response body:", result);

      if (!response.ok) {
        const errorData = await response.json();
        console.log("Response not ok, errorData:", errorData);
        throw new Error(errorData.message || "Failed to generate draw");
      }

      if (!result.success) {
        console.log("Result not successful, result:", result);
        throw new Error(result.message || "Failed to generate draw");
      }

      // Refresh the page after successful draw generation
      console.log("Reloading page");
      window.location.reload();
    } catch (error) {
      console.log("Error in handleGenerateDraw:", error);
      setDrawError(error instanceof Error ? error.message : "Failed to generate draw");
    } finally {
      setIsGeneratingDraw(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/simulations">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{simulation.name}</h1>
            <p className="text-muted-foreground">
              {simulation.ruleset.name} • Created {new Date(simulation.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={handleGenerateDraw} disabled={isGeneratingDraw}>
            {isGeneratingDraw ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Shuffle className="mr-2 h-4 w-4" />
                Generate Draw
              </>
            )}
          </Button>
          <Badge variant="secondary">{simulation.ruleset.tournamentType}</Badge>
        </div>
      </div>

      {/* Draw Error Display */}
      {drawError && (
        <Card className="border-destructive/50">
          <CardContent className="flex items-center gap-3 py-4 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm font-medium">{drawError}</span>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Groups</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{groupStandings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Qualified Teams</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{qualifiedTeams.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projection</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {projection?.lastUpdated ? new Date(projection.lastUpdated).toLocaleDateString() : "Pending"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Champion</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="truncate text-2xl font-bold">{projectedChampion ?? "TBD"}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="space-y-4">
        <div className="flex h-auto flex-wrap justify-start gap-2 rounded-md bg-muted p-1">
          <Button variant={activeTab === "overview" ? "secondary" : "ghost"} size="sm" onClick={() => setActiveTab("overview")}>Overview</Button>
          <Button variant={activeTab === "matches" ? "secondary" : "ghost"} size="sm" onClick={() => setActiveTab("matches")}>Match Overrides</Button>
          <Button variant={activeTab === "groups" ? "secondary" : "ghost"} size="sm" onClick={() => setActiveTab("groups")}>Group Standings</Button>
          <Button variant={activeTab === "qualified" ? "secondary" : "ghost"} size="sm" onClick={() => setActiveTab("qualified")}>Qualified Teams</Button>
          {hasKnockoutBracket && <Button variant={activeTab === "knockout" ? "secondary" : "ghost"} size="sm" onClick={() => setActiveTab("knockout")}>Knockout Bracket</Button>}
        </div>

        {activeTab === "overview" && <div className="space-y-4">
          {projectionError && (
            <Card className="border-destructive/50">
              <CardContent className="flex items-center gap-3 py-4 text-destructive">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm font-medium">{projectionError}</span>
              </CardContent>
            </Card>
          )}

          {!projectionError && !hasProjection && (
            <EmptyState
              title="No projection available"
              description="Projection data will appear after the simulation is calculated"
            />
          )}

          <Card>
            <CardHeader>
              <CardTitle>Simulation Information</CardTitle>
              <CardDescription>Overview of your simulation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tournament Type</p>
                  <p className="text-lg">{simulation.ruleset.tournamentType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Format</p>
                  <p className="text-lg">{simulation.ruleset.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Groups</p>
                  <p className="text-lg">{groupStandings.length}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Teams Advancing</p>
                  <p className="text-lg">{qualifiedTeams.length}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Projected Champion</p>
                  <p className="text-lg">{projectedChampion ?? "To be determined"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Projected Knockout Results</p>
                  <p className="text-lg">{projectedMatchCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {groupStandings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Group Standings Summary</CardTitle>
                <CardDescription>Current standings across all groups</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {groupStandings.slice(0, 4).map((group) => (
                    <div key={group.groupId}>
                      <h4 className="font-semibold mb-2">{group.groupName}</h4>
                      <div className="space-y-1">
                        {group.teams.slice(0, 3).map((team) => (
                          <div
                            key={team.teamId}
                            className="flex items-center justify-between rounded-md px-2 py-1 text-sm data-[changed=true]:bg-amber-500/10"
                            data-changed={isChangedByProjection(team)}
                          >
                            <span className="flex items-center gap-2">
                              <span className="text-muted-foreground">{team.position}.</span>
                              {team.teamName}
                              {team.qualified && <Badge variant="secondary" className="text-xs">Q</Badge>}
                              {isChangedByProjection(team) && <Zap className="h-3 w-3 text-amber-500" />}
                            </span>
                            <span className="font-medium">{team.points} pts</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>}

        {activeTab === "matches" && <div className="space-y-4">
          <MatchOverrideUI
            simulationId={simulation.id}
            userId={simulation.userId}
            onOverrideSuccess={() => window.location.reload()}
          />
        </div>}

        {activeTab === "groups" && <div className="space-y-4">
          {groupStandings.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {groupStandings.map((group) => (
                <Card key={group.groupId}>
                  <CardHeader>
                    <CardTitle>{group.groupName}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <GroupStandingsTable standings={group.teams} />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No group standings available"
              description="Group standings will appear here once matches are played"
            />
          )}
        </div>}

        {activeTab === "qualified" && <div className="space-y-4">
          {qualifiedTeams.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Qualified Teams</CardTitle>
                <CardDescription>Teams advancing to the knockout stage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {qualifiedTeams.map((team) => (
                    <div
                      key={team.teamId}
                      className="flex flex-col gap-3 rounded-lg border p-3 data-[changed=true]:border-amber-500/50 data-[changed=true]:bg-amber-500/10 sm:flex-row sm:items-center sm:justify-between"
                      data-changed={isChangedByProjection(team)}
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{team.groupCode}</Badge>
                        <span className="font-medium">{team.teamName}</span>
                        {isChangedByProjection(team) && <Badge variant="secondary">Projected</Badge>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{team.knockoutStage}</Badge>
                        <span className="text-sm text-muted-foreground">#{team.position}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              title="No qualified teams yet"
              description="Teams will appear here once they qualify for the knockout stage"
            />
          )}
        </div>}

        {hasKnockoutBracket && activeTab === "knockout" && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Knockout Bracket</CardTitle>
                <CardDescription>Tournament bracket and results</CardDescription>
              </CardHeader>
              <CardContent>
                <KnockoutBracketView bracket={projection?.knockoutBracket ?? {}} />
                {projectedChampion && (
                  <div className="mt-6 rounded-lg border bg-muted/40 p-4 text-center">
                    <p className="text-sm text-muted-foreground">Projected Champion</p>
                    <p className="text-2xl font-bold">{projectedChampion}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
