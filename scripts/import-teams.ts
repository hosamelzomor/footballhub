import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const teams = [
    { name: "Algeria", shortName: "ALG", slug: "algeria", country: "Algeria" },
    { name: "Ecuador", shortName: "ECU", slug: "ecuador", country: "Ecuador" }
  ];

  await prisma.team.createMany({
    data: teams,
    skipDuplicates: true
  });

  console.log(`${teams.length} teams imported.`);
}

main().finally(async () => {
  await prisma.$disconnect();
});
