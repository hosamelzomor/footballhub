"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface Match {
  id: string;
  homeTeam: { id: string; name: string };
  awayTeam: { id: string; name: string };
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  stage: { name: string };
  group?: { name: string };
}

interface MatchOverrideUIProps {
  simulationId: string;
  userId: string;
  onOverrideSuccess?: () => void;
}

export function MatchOverrideUI({ simulationId, userId, onOverrideSuccess }: MatchOverrideUIProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, { home: string; away: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/v1/matches");
      const result = await response.json();
      
      if (result.success) {
        setMatches(result.data);
        const initialScores: Record<string, { home: string; away: string }> = {};
        result.data.forEach((match: Match) => {
          initialScores[match.id] = {
            home: match.homeScore?.toString() ?? "",
            away: match.awayScore?.toString() ?? "",
          };
        });
        setScores(initialScores);
      }
     } catch {
       setError("Failed to load matches");
     } finally {
       setLoading(false);
     }
  };

  const handleScoreChange = (matchId: string, team: "home" | "away", value: string) => {
    if (value === "" || /^\d+$/.test(value)) {
      const numValue = value === "" ? "" : Math.min(50, Math.max(0, parseInt(value)));
      setScores((prev) => ({
        ...prev,
        [matchId]: {
          ...prev[matchId],
          [team]: numValue.toString(),
        },
      }));
    }
  };

  const handleOverride = async (matchId: string) => {
    setError(null);
    setSuccess(null);
    
    const score = scores[matchId];
    if (!score || score.home === "" || score.away === "") {
      setError("Please enter both home and away scores");
      return;
    }

    const homeScore = parseInt(score.home);
    const awayScore = parseInt(score.away);

    if (homeScore < 0 || homeScore > 50 || awayScore < 0 || awayScore > 50) {
      setError("Scores must be between 0 and 50");
      return;
    }

    try {
      setSaving(matchId);

      const overrideResponse = await fetch(`/api/v1/simulation/${simulationId}/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          homeScore,
          awayScore,
          userId,
        }),
      });

      if (!overrideResponse.ok) {
        const errorData = await overrideResponse.json();
        throw new Error(errorData.message || "Failed to override match");
      }

      const recalcResponse = await fetch(`/api/v1/simulation/${simulationId}/recalculate`, {
        method: "POST",
      });

      if (!recalcResponse.ok) {
        throw new Error("Failed to recalculate simulation");
      }

      setSuccess("Match override applied and simulation recalculated");

      if (onOverrideSuccess) {
        onOverrideSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to override match");
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Match Overrides</CardTitle>
        <CardDescription>Override match results to explore different scenarios</CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-500/10 text-green-700 dark:text-green-400 rounded-lg text-sm">
            {success}
          </div>
        )}
        <div className="space-y-4">
          {matches.map((match) => (
            <div
              key={match.id}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border rounded-lg"
            >
              <div className="flex-1 space-y-1">
                <div className="font-medium">
                  {match.homeTeam.name} vs {match.awayTeam.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {match.group?.name || match.stage.name} • {match.status}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Home"
                  value={scores[match.id]?.home ?? ""}
                  onChange={(e) => handleScoreChange(match.id, "home", e.target.value)}
                  className="w-20 text-center"
                  disabled={saving === match.id}
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Away"
                  value={scores[match.id]?.away ?? ""}
                  onChange={(e) => handleScoreChange(match.id, "away", e.target.value)}
                  className="w-20 text-center"
                  disabled={saving === match.id}
                />
                <Button
                  onClick={() => handleOverride(match.id)}
                  disabled={saving !== null}
                  size="sm"
                >
                  {saving === match.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Saving
                    </>
                  ) : (
                    "Override"
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
