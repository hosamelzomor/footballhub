import { NextRequest, NextResponse } from "next/server";
import { TeamService } from "@/services/team/service";
import { z } from "zod";

const TeamSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  shortName: z.string().optional(),
  country: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const service = new TeamService();
  const team = await service.getById(id);

  if (!team) {
    return NextResponse.json({ message: "Team not found" }, { status: 404 });
  }

  return NextResponse.json(team);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const body = await request.json();
  const data = TeamSchema.parse(body);

  const service = new TeamService();
  const team = await service.update(id, data);

  return NextResponse.json(team);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const service = new TeamService();
  await service.delete(id);

  return NextResponse.json({ success: true });
}
