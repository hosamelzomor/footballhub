import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const competition = await prisma.competition.upsert({
    where: {
      slug: "fifa-world-cup",
    },
    update: {},
    create: {
      name: "FIFA World Cup",
      slug: "fifa-world-cup",
      type: "CUP",
    },
  });
  await prisma.team.createMany({
    data: [
      {
        name: "Argentina",
        shortName: "ARG",
        slug: "argentina",
        country: "Argentina",
      },
      {
        name: "Brazil",
        shortName: "BRA",
        slug: "brazil",
        country: "Brazil",
      },
      {
        name: "Germany",
        shortName: "GER",
        slug: "germany",
        country: "Germany",
      },
      {
        name: "Egypt",
        shortName: "EGY",
        slug: "egypt",
        country: "Egypt",
      },
    ],
    skipDuplicates: true,
  });
  console.log("Competition created:", competition.name);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });