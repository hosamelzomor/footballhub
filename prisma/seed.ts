import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Competition
  const competition = await prisma.competition.upsert({
    where: {
      slug: "fifa-world-cup",
    },
    update: {},
    create: {
      name: "FIFA World Cup",
      slug: "fifa-world-cup",
      type: "CUP",
      isActive: true,
    },
  });

  // Admin User - Created BEFORE reading any optional data files
  const adminPassword = "Password123!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: {
      email: "admin@footballhub.com",
    },
    update: {},
    create: {
      email: "admin@footballhub.com",
      name: "Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Admin user created: admin@footballhub.com");

  // Teams - Optional file, skip gracefully if not found
  try {
    const teamsPath = path.join(process.cwd(), "data", "teams.json");
    if (fs.existsSync(teamsPath)) {
      const teams = JSON.parse(
        fs.readFileSync(teamsPath, "utf8")
      );
      await prisma.team.createMany({
        data: teams,
        skipDuplicates: true,
      });
    } else {
      console.log("Skipping teams.json - file not found");
    }
  } catch (error) {
    console.log("Skipping teams.json - error reading file:", error instanceof Error ? error.message : String(error));
  }

  // Season
  const season = await prisma.season.upsert({
    where: {
      id: "world-cup-2026",
    },
    update: {},
    create: {
      id: "world-cup-2026",
      competitionId: competition.id,
      name: "FIFA World Cup 2026",
      startDate: new Date("2026-06-11"),
      endDate: new Date("2026-07-19"),
      status: "UPCOMING",
      isCurrent: true,
    },
  });
  await prisma.stage.createMany({
    data: [
      {
        seasonId: season.id,
        name: "Group Stage",
        type: "GROUP",
        sortOrder: 1,
      },
      {
        seasonId: season.id,
        name: "Round of 32",
        type: "ROUND_OF_32",
        sortOrder: 2,
      },
      {
        seasonId: season.id,
        name: "Round of 16",
        type: "ROUND_OF_16",
        sortOrder: 3,
      },
      {
        seasonId: season.id,
        name: "Quarter-finals",
        type: "QUARTER_FINAL",
        sortOrder: 4,
      },
      {
        seasonId: season.id,
        name: "Semi-finals",
        type: "SEMI_FINAL",
        sortOrder: 5,
      },
      {
        seasonId: season.id,
        name: "Third Place",
        type: "THIRD_PLACE",
        sortOrder: 6,
      },
      {
        seasonId: season.id,
        name: "Final",
        type: "FINAL",
        sortOrder: 7,
      },
    ],
    skipDuplicates: true,
  });
  console.log("Competition created:", competition.name);
  console.log("Season created: FIFA World Cup 2026");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

