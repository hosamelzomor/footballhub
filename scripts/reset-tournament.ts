import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.standing.deleteMany({});
  await prisma.match.deleteMany({});
  await prisma.groupTeam.deleteMany({});
  await prisma.group.deleteMany({});

  console.log("Tournament data cleared successfully.");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
