import { NextRequest } from "next/server";
import { z } from "zod";
import { TeamService } from "@/services/team/service";
import { apiHandler } from "@/lib/api/handler";

const TeamSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  shortName: z.string().optional(),
  country: z.string().optional(),
});

export async function GET() {
  const service = new TeamService();

  return apiHandler(async () => {
    return await service.getAll();
  });
}

export async function POST(request: NextRequest) {
  return apiHandler(async () => {
    const body = await request.json();
    const data = TeamSchema.parse(body);

    const service = new TeamService();
    return await service.create(data);
  });
}
