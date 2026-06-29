import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const groups = await prisma.group.findMany({
    orderBy: {
      sortOrder: "asc",
    },
    include: {
      teams: {
        orderBy: {
          position: "asc",
        },
        include: {
          team: true,
        },
      },
      stage: true,
    },
  });

  return NextResponse.json({
    success: true,
    data: groups,
  });
}
