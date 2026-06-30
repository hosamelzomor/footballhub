import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.team.deleteMany({});

  console.log("Teams table cleared.");
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
