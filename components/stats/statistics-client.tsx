"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Trophy, Shield, Crown, Medal, Target, Sword } from "lucide-react";
import Link from "next/link";
import { TournamentStatistics } from "@/services/statistics/statistics.types";

interface SimulationData {
  id: string;
  name: string;
  userId: string;
  tournamentId: string;
  seasonId: string;
  createdAt: string;
  updatedAt: string;
  ruleset: { name: string; tournamentType: string };
}

interface StatisticsClientProps {
  simulation: SimulationData;
  statistics: TournamentStatistics;
}

function StatCard({ title, value, icon: Icon, description }: { title: string; value: string | number; icon: React.ElementType; description?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );
}

function TopScorersTable({ scorers }: { scorers: Array<{ playerName: string; teamName: string; goals: number }> }) {
  if (scorers.length === 0) {
    return <p className="text-sm text-muted-foreground">No scorers data available</p>;
  }

  return (
    <div className="space-y-2">
      {scorers.slice(0, 10).map((scorer, index) => (
        <div key={`${scorer.playerName}-${index}`} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium w-4">{index + 1}.</span>
            <div>
              <p className="font-medium">{scorer.playerName}</p>
              <p className="text-sm text-muted-foreground">{scorer.teamName}</p>
            </div>
          </div>
          <Badge variant="secondary">{scorer.goals} goals</Badge>
        </div>
      ))}
    </div>
  );
}

function TeamStatsTable({ stats }: { stats: Array<{ teamName: string; goalsFor?: number; goalsAgainst?: number; count?: number; draws?: number }> }) {
  if (stats.length === 0) {
    return <p className="text-sm text-muted-foreground">No data available</p>;
  }

  return (
    <div className="space-y-2">
      {stats.slice(0, 10).map((stat, index) => (
        <div key={`${stat.teamName}-${index}`} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium w-4">{index + 1}.</span>
            <span className="font-medium">{stat.teamName}</span>
          </div>
          <div className="text-right">
            {stat.goalsFor !== undefined && <p className="font-medium">{stat.goalsFor}</p>}
            {stat.goalsAgainst !== undefined && <p className="text-sm text-muted-foreground">{stat.goalsAgainst}</p>}
            {stat.count !== undefined && <Badge variant="secondary">{stat.count}</Badge>}
            {stat.draws !== undefined && <Badge variant="secondary">{stat.draws} draws</Badge>}
          </div>
        </div>
      ))}
    </div>
  );
}

function BiggestWinCard({ win }: { win: { homeTeamName: string; awayTeamName: string; homeScore: number; awayScore: number; goalDifference: number } | null }) {
  if (!win) {
    return <p className="text-sm text-muted-foreground">No biggest win recorded yet</p>;
  }

  const winner = win.homeScore > win.awayScore ? win.homeTeamName : win.awayTeamName;
  const loser = win.homeScore > win.awayScore ? win.awayTeamName : win.homeTeamName;
  const score = win.homeScore > win.awayScore ? `${win.homeScore}-${win.awayScore}` : `${win.awayScore}-${win.homeScore}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-4">
        <div className="text-center">
          <p className="font-bold text-lg">{winner}</p>
          <p className="text-sm text-muted-foreground">Winner</p>
        </div>
        <div className="text-center">
          <p className="font-bold text-2xl">{score}</p>
          <p className="text-sm text-muted-foreground">Score</p>
        </div>
        <div className="text-center">
          <p className="font-bold text-lg">{loser}</p>
          <p className="text-sm text-muted-foreground">Loser</p>
        </div>
      </div>
      <div className="text-center">
        <Badge variant="outline">Goal Difference: +{win.goalDifference}</Badge>
      </div>
    </div>
  );
}

export function StatisticsClient({ simulation, statistics }: StatisticsClientProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/simulations/${simulation.id}`}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Tournament Statistics</h1>
            <p className="text-muted-foreground">
              {simulation.name} • {simulation.ruleset.name}
            </p>
          </div>
        </div>
        <Badge variant="secondary">{simulation.ruleset.tournamentType}</Badge>
      </div>

      {/* Champion and Runner-up */}
      {(statistics.tournamentChampion || statistics.tournamentRunnerUp) && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tournament Champion</CardTitle>
              <Crown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-center">
                {statistics.tournamentChampion || "TBD"}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tournament Runner-up</CardTitle>
              <Medal className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-center">
                {statistics.tournamentRunnerUp || "TBD"}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Top Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Top Scorer"
          value={statistics.topScorers[0]?.playerName || "N/A"}
          icon={Target}
          description={`${statistics.topScorers[0]?.goals || 0} goals`}
        />
        <StatCard
          title="Best Defense"
          value={statistics.bestDefense[0]?.teamName || "N/A"}
          icon={Shield}
          description={`${statistics.bestDefense[0]?.goalsAgainst || 0} conceded`}
        />
        <StatCard
          title="Most Goals"
          value={statistics.mostGoalsByTeam[0]?.teamName || "N/A"}
          icon={Trophy}
          description={`${statistics.mostGoalsByTeam[0]?.goalsFor || 0} goals`}
        />
        <StatCard
          title="Biggest Win"
          value={statistics.biggestWin ? `${statistics.biggestWin.goalDifference}+` : "N/A"}
          icon={Sword}
          description={statistics.biggestWin ? `${statistics.biggestWin.homeScore}-${statistics.biggestWin.awayScore}` : ""}
        />
      </div>

      {/* Detailed Statistics */}
      <div className="space-y-4">
        {/* Top Scorers */}
        <Card>
          <CardHeader>
            <CardTitle>Top Scorers</CardTitle>
            <CardDescription>Players with the most goals</CardDescription>
          </CardHeader>
          <CardContent>
            <TopScorersTable scorers={statistics.topScorers} />
          </CardContent>
        </Card>

        {/* Top Assists */}
        {statistics.topAssists.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Top Assists</CardTitle>
              <CardDescription>Players with the most assists</CardDescription>
            </CardHeader>
            <CardContent>
              <TopScorersTable scorers={statistics.topAssists.map(a => ({ ...a, goals: a.assists }))} />
            </CardContent>
          </Card>
        )}

        {/* Wins/Draws/Losses Leaderboards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Most Wins</CardTitle>
              <CardDescription>Teams with most victories</CardDescription>
            </CardHeader>
            <CardContent>
              <TeamStatsTable stats={statistics.winsLeaderboard} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Most Draws</CardTitle>
              <CardDescription>Teams with most draws</CardDescription>
            </CardHeader>
            <CardContent>
              <TeamStatsTable stats={statistics.mostDraws} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Most Losses</CardTitle>
              <CardDescription>Teams with most losses</CardDescription>
            </CardHeader>
            <CardContent>
              <TeamStatsTable stats={statistics.lossesLeaderboard} />
            </CardContent>
          </Card>
        </div>

        {/* Goals For/Against */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Goals For Leaderboard</CardTitle>
              <CardDescription>Teams with most goals scored</CardDescription>
            </CardHeader>
            <CardContent>
              <TeamStatsTable stats={statistics.goalsForLeaderboard} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Goals Against Leaderboard</CardTitle>
              <CardDescription>Teams with fewest goals conceded</CardDescription>
            </CardHeader>
            <CardContent>
              <TeamStatsTable stats={statistics.goalsAgainstLeaderboard} />
            </CardContent>
          </Card>
        </div>

        {/* Biggest Win */}
        <Card>
          <CardHeader>
            <CardTitle>Biggest Win</CardTitle>
            <CardDescription>Largest margin of victory</CardDescription>
          </CardHeader>
          <CardContent>
            <BiggestWinCard win={statistics.biggestWin} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}