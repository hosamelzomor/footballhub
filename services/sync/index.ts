import { serverEnv } from "@/config/env";
import { getDataProvider } from "@/services/providers";

export async function runExternalSync() {
  const provider = getDataProvider(serverEnv.EXTERNAL_API_PROVIDER);
  const healthy = await provider.healthCheck();

  if (!healthy) {
    throw new Error(`External provider "${provider.name}" failed health check.`);
  }

  return provider.sync();
}
