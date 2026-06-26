import { serverEnv } from "@/config/env";
import { getDataProvider } from "@/services/providers";

export async function runExternalSync() {
  const provider = getDataProvider(serverEnv.EXTERNAL_API_PROVIDER);
  const healthy = await provider.healthCheck();

  if (!healthy) {
    throw new Error(`External provider "${provider.name}" failed health check.`);
  }

  if ("sync" in provider && typeof provider.sync === "function") {
    return provider.sync();
  }

  return {
    provider: provider.name,
    recordsSynced: 0,
    success: true,
  };
}
