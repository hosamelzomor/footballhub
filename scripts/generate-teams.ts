import fs from "fs/promises";

async function main() {
  const teams = [
    { name: "Argentina", shortName: "ARG", slug: "argentina", country: "Argentina" },
    { name: "Brazil", shortName: "BRA", slug: "brazil", country: "Brazil" },
    { name: "Germany", shortName: "GER", slug: "germany", country: "Germany" },
    { name: "France", shortName: "FRA", slug: "france", country: "France" },
    { name: "Spain", shortName: "ESP", slug: "spain", country: "Spain" },
    { name: "England", shortName: "ENG", slug: "england", country: "England" },
    { name: "Portugal", shortName: "POR", slug: "portugal", country: "Portugal" },
    { name: "Netherlands", shortName: "NED", slug: "netherlands", country: "Netherlands" },
    { name: "Belgium", shortName: "BEL", slug: "belgium", country: "Belgium" },
    { name: "Croatia", shortName: "CRO", slug: "croatia", country: "Croatia" },
    { name: "Uruguay", shortName: "URU", slug: "uruguay", country: "Uruguay" },
    { name: "Mexico", shortName: "MEX", slug: "mexico", country: "Mexico" },
    { name: "USA", shortName: "USA", slug: "usa", country: "United States" },
    { name: "Canada", shortName: "CAN", slug: "canada", country: "Canada" },
    { name: "Japan", shortName: "JPN", slug: "japan", country: "Japan" },
    { name: "South Korea", shortName: "KOR", slug: "south-korea", country: "South Korea" },
    { name: "Australia", shortName: "AUS", slug: "australia", country: "Australia" },
    { name: "Egypt", shortName: "EGY", slug: "egypt", country: "Egypt" }
  ];

  await fs.writeFile(
    "data/teams.json",
    JSON.stringify(teams, null, 2)
  );

  console.log(`Generated ${teams.length} teams`);
}

main().catch(console.error);
