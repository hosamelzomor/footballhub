import { Badge } from "@/components/ui/badge";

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

interface GroupStandingsTableProps {
  standings: TeamStanding[];
}

export function GroupStandingsTable({ standings }: GroupStandingsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2 font-medium">#</th>
            <th className="text-left p-2 font-medium">Team</th>
            <th className="text-center p-2 font-medium">P</th>
            <th className="text-center p-2 font-medium">W</th>
            <th className="text-center p-2 font-medium">D</th>
            <th className="text-center p-2 font-medium">L</th>
            <th className="text-center p-2 font-medium">GF</th>
            <th className="text-center p-2 font-medium">GA</th>
            <th className="text-center p-2 font-medium">GD</th>
            <th className="text-center p-2 font-medium">Pts</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((team) => (
            <tr key={team.teamId} className="border-b hover:bg-muted/50">
              <td className="p-2">
                <span className="text-muted-foreground">{team.position}</span>
              </td>
              <td className="p-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{team.teamName}</span>
                  {team.qualified && (
                    <Badge variant="secondary" className="text-xs">
                      Q
                    </Badge>
                  )}
                </div>
              </td>
              <td className="text-center p-2">{team.played}</td>
              <td className="text-center p-2">{team.won}</td>
              <td className="text-center p-2">{team.drawn}</td>
              <td className="text-center p-2">{team.lost}</td>
              <td className="text-center p-2">{team.goalsFor}</td>
              <td className="text-center p-2">{team.goalsAgainst}</td>
              <td className="text-center p-2">
                <span className={team.goalDifference > 0 ? "text-green-600" : team.goalDifference < 0 ? "text-red-600" : ""}>
                  {team.goalDifference > 0 ? "+" : ""}{team.goalDifference}
                </span>
              </td>
              <td className="text-center p-2 font-bold">{team.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
