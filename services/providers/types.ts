/** Supported external football data providers (integration in a future phase). */
export type ExternalApiProvider = "api-football" | "sportmonks" | "mock";

export interface ExternalApiConfig {
  provider: ExternalApiProvider;
  apiKey?: string;
  baseUrl?: string;
}

export interface SyncResult {
  provider: ExternalApiProvider;
  recordsSynced: number;
  success: boolean;
  error?: string;
}

export interface DataProvider {
  readonly name: ExternalApiProvider;
  healthCheck(): Promise<boolean>;
  sync(): Promise<SyncResult>;
}
