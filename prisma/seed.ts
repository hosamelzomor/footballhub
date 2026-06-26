import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const tournament = await prisma.tournament.upsert({
    where: { slug: "world-cup-2026" },
    update: {},
    create: {
      slug: "world-cup-2026",
      name: "FIFA World Cup 2026",
      year: 2026,
      description: "United States, Canada, and Mexico",
      isActive: true,
      formatConfig: {
        teams: 48,
        groups: 12,
        knockoutSize: 32,
      },
    },
  });

  console.log(`Seeded tournament: ${tournament.name} (${tournament.slug})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
