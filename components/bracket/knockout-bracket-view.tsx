import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

interface KnockoutBracketViewProps {
  bracket: {
    roundOf32?: { matches: KnockoutMatch[] };
    roundOf16?: { matches: KnockoutMatch[] };
    quarterFinals?: { matches: KnockoutMatch[] };
    semiFinals?: { matches: KnockoutMatch[] };
    thirdPlace?: KnockoutMatch[];
    final?: KnockoutMatch[];
  };
}

function MatchCard({ match }: { match: KnockoutMatch }) {
  return (
    <Card className="p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className={`text-sm ${match.winnerId === match.homeTeamId ? "font-bold" : ""}`}>
          {match.homeTeamName}
        </span>
        {match.status === "FINISHED" && match.homeScore !== undefined ? (
          <Badge variant={match.winnerId === match.homeTeamId ? "default" : "secondary"}>
            {match.homeScore}
          </Badge>
        ) : (
          <Badge variant="outline">-</Badge>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-sm ${match.winnerId === match.awayTeamId ? "font-bold" : ""}`}>
          {match.awayTeamName}
        </span>
        {match.status === "FINISHED" && match.awayScore !== undefined ? (
          <Badge variant={match.winnerId === match.awayTeamId ? "default" : "secondary"}>
            {match.awayScore}
          </Badge>
        ) : (
          <Badge variant="outline">-</Badge>
        )}
      </div>
    </Card>
  );
}

function RoundSection({ title, matches }: { title: string; matches: KnockoutMatch[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-center">{title}</h3>
      <div className="space-y-3">
        {matches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </div>
  );
}

export function KnockoutBracketView({ bracket }: KnockoutBracketViewProps) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {bracket.roundOf32 && bracket.roundOf32.matches.length > 0 && (
          <RoundSection title="Round of 32" matches={bracket.roundOf32.matches} />
        )}
        {bracket.roundOf16 && bracket.roundOf16.matches.length > 0 && (
          <RoundSection title="Round of 16" matches={bracket.roundOf16.matches} />
        )}
        {bracket.quarterFinals && bracket.quarterFinals.matches.length > 0 && (
          <RoundSection title="Quarter Finals" matches={bracket.quarterFinals.matches} />
        )}
        {bracket.semiFinals && bracket.semiFinals.matches.length > 0 && (
          <RoundSection title="Semi Finals" matches={bracket.semiFinals.matches} />
        )}
      </div>

      {((bracket.thirdPlace && bracket.thirdPlace.length > 0) ||
        (bracket.final && bracket.final.length > 0)) && (
        <div className="grid gap-6 md:grid-cols-2 max-w-2xl mx-auto">
          {bracket.thirdPlace && bracket.thirdPlace.length > 0 && (
            <RoundSection title="Third Place" matches={bracket.thirdPlace} />
          )}
          {bracket.final && bracket.final.length > 0 && (
            <RoundSection title="Final" matches={bracket.final} />
          )}
        </div>
      )}
    </div>
  );
}
