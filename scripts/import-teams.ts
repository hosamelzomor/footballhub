import { PrismaClient } from "@prisma/client";
import fs from "fs/promises";

const prisma = new PrismaClient();

async function main() {
  const raw = await fs.readFile("data/teams.json", "utf8");
  const teams = JSON.parse(raw);

  for (const team of teams) {
    await prisma.team.upsert({
      where: {
        slug: team.slug,
      },
      update: {
        name: team.name,
        shortName: team.shortName,
        country: team.country,
      },
      create: {
        name: team.name,
        shortName: team.shortName,
        slug: team.slug,
        country: team.country,
      },
    });
  }

  console.log(`Imported ${teams.length} teams`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
