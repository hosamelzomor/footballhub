import { NextResponse } from "next/server";
import { GroupService } from "@/services/group/service";

export async function GET() {
  const service = new GroupService();
  return NextResponse.json(await service.getAll());
}
