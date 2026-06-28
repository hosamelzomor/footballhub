export interface DrawTeam {
  id: string;
  name: string;
  fifaRank?: number;
  confederation?: string;
}

export interface DrawGroup {
  code: string;
  teams: DrawTeam[];
}

export interface DrawResult {
  groups: DrawGroup[];
}
