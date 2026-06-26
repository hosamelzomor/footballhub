import type { DataProvider, ExternalApiProvider, SyncResult } from "./types";

/** Placeholder mock provider for local development until real API integration. */
class MockDataProvider implements DataProvider {
  readonly name: ExternalApiProvider = "mock";

  async healthCheck(): Promise<boolean> {
    return true;
  }

  async sync(): Promise<SyncResult> {
    return {
      provider: this.name,
      recordsSynced: 0,
      success: true,
    };
  }
}

const providers: Partial<Record<ExternalApiProvider, DataProvider>> = {
  mock: new MockDataProvider(),
};

export function getDataProvider(provider: ExternalApiProvider): DataProvider {
  const instance = providers[provider];
  if (!instance) {
    throw new Error(`Data provider "${provider}" is not registered yet.`);
  }
  return instance;
}

export function registerDataProvider(provider: ExternalApiProvider, instance: DataProvider): void {
  providers[provider] = instance;
}

export { MockDataProvider };
