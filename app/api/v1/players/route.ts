import { PlayerService } from "@/services/player/service";
import { apiHandler } from "@/lib/api/handler";

export async function GET() {
  const service = new PlayerService();

  return apiHandler(async () => {
    return await service.getAll();
  });
}
