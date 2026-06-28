export type ImportSource = "api" | "csv" | "json" | "excel";

export interface ImportOptions {
  source: ImportSource;
  entity: "teams" | "players" | "venues" | "matches";
  filePath?: string;
}

export interface ImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: string[];
}
