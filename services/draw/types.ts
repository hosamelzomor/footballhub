export interface DrawTeam {
  id: string;
  name: string;
  shortName: string | null;
  country: string | null;
  fifaRank?: number;
  confederation?: string;
}

export interface DrawGroup {
  id?: string;
  code: string;
  name: string;
  sortOrder: number;
  teams: DrawTeam[];
}

export interface DrawResult {
  groups: DrawGroup[];
}
