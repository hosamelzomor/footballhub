#!/usr/bin/env tsx
import { SimulationService } from "../services/simulation/service";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testKnockoutDraw() {
  try {
    console.log("Testing FIFA World Cup 2026 knockout draw generation...");

    const simulationService = new SimulationService();

    // Test 1: Verify ruleset is correct
    const ruleset = simulationService.getWorldCup2026Ruleset();
    console.log(`\n📋 Ruleset Verification:`);
    console.log(`- Name: ${ruleset.name}`);
    console.log(`- Group Count: ${ruleset.groupCount}`);
    console.log(`- Teams Per Group: ${ruleset.teamsPerGroup}`);
    console.log(`- Group Winners: ${ruleset.qualificationRules.groupWinners}`);
    console.log(`- Group Runners-Up: ${ruleset.qualificationRules.groupRunnersUp}`);
    console.log(`- Best Third Place: ${ruleset.qualificationRules.bestThirdPlace}`);

    if (ruleset.groupCount === 12 &&
        ruleset.teamsPerGroup === 4 &&
        ruleset.qualificationRules.groupWinners === 12 &&
        ruleset.qualificationRules.groupRunnersUp === 12 &&
        ruleset.qualificationRules.bestThirdPlace === 8) {
      console.log("✅ SUCCESS: Ruleset matches FIFA World Cup 2026 format");
    } else {
      console.log("❌ ERROR: Ruleset does not match FIFA World Cup 2026 format");
      return false;
    }

    // Test 2: Create a simulation and recalculate to test the full pipeline
    console.log("\n🧪 Testing full simulation pipeline...");

    // Create a test user
    const testUser = await prisma.user.upsert({
      where: { email: "test@knockout.com" },
      update: {},
      create: {
        email: "test@knockout.com",
        name: "Test User",
        passwordHash: "test123",
        role: "USER",
      },
    });

    // Create a test tournament
    const testTournament = await prisma.competition.upsert({
      where: { slug: "test-tournament" },
      update: {},
      create: {
        name: "Test Tournament",
        slug: "test-tournament",
        type: "CUP",
        isActive: true,
      },
    });

    // Create a test season
    const testSeason = await prisma.season.upsert({
      where: { id: "test-season-2026" },
      update: {},
      create: {
        id: "test-season-2026",
        competitionId: testTournament.id,
        name: "Test Season 2026",
        startDate: new Date("2026-06-01"),
        endDate: new Date("2026-07-31"),
        status: "UPCOMING",
        isCurrent: true,
      },
    });

    // Create a simulation
    const simulation = await simulationService.createSimulation(
      testUser.id,
      testTournament.id,
      testSeason.id,
      "Test Knockout Simulation"
    );

    console.log(`✅ SUCCESS: Created simulation ${simulation.id}`);

    // Recalculate the simulation to test the knockout pipeline
    console.log("🔄 Recalculating simulation to test knockout pipeline...");
    const projection = await simulationService.recalculateSimulation(simulation.id);

    console.log(`✅ SUCCESS: Simulation recalculated successfully`);

    // Verify the knockout bracket
    console.log("\n📊 Knockout Bracket Verification:");

    if (projection.knockoutBracket.roundOf32?.matches.length === 16) {
      console.log("✅ SUCCESS: Round of 32 has exactly 16 matches");
    } else {
      console.log(`❌ ERROR: Round of 32 has ${projection.knockoutBracket.roundOf32?.matches.length || 0} matches, expected 16`);
      return false;
    }

    if (projection.knockoutBracket.roundOf16?.matches.length === 8) {
      console.log("✅ SUCCESS: Round of 16 has exactly 8 matches");
    } else {
      console.log(`❌ ERROR: Round of 16 has ${projection.knockoutBracket.roundOf16?.matches.length || 0} matches, expected 8`);
      return false;
    }

    if (projection.knockoutBracket.quarterFinals?.matches.length === 4) {
      console.log("✅ SUCCESS: Quarter-finals has exactly 4 matches");
    } else {
      console.log(`❌ ERROR: Quarter-finals has ${projection.knockoutBracket.quarterFinals?.matches.length || 0} matches, expected 4`);
      return false;
    }

    if (projection.knockoutBracket.semiFinals?.matches.length === 2) {
      console.log("✅ SUCCESS: Semi-finals has exactly 2 matches");
    } else {
      console.log(`❌ ERROR: Semi-finals has ${projection.knockoutBracket.semiFinals?.matches.length || 0} matches, expected 2`);
      return false;
    }

    if (projection.knockoutBracket.final?.length === 1) {
      console.log("✅ SUCCESS: Final has exactly 1 match");
    } else {
      console.log(`❌ ERROR: Final has ${projection.knockoutBracket.final?.length || 0} matches, expected 1`);
      return false;
    }

    if (projection.knockoutBracket.thirdPlace?.length === 1) {
      console.log("✅ SUCCESS: Third place match has exactly 1 match");
    } else {
      console.log(`❌ ERROR: Third place match has ${projection.knockoutBracket.thirdPlace?.length || 0} matches, expected 1`);
      return false;
    }

    // Verify no byes or dummy teams in Round of 32
    let hasByes = false;
    let hasDummyTeams = false;

    projection.knockoutBracket.roundOf32?.matches.forEach((match) => {
      if (!match.awayTeamId || match.awayTeamName === "TBD") {
        hasByes = true;
        console.log(`❌ ERROR: Match ${match.id} has a bye (no away team)`);
      }
      if (match.homeTeamName === "TBD" || match.awayTeamName === "TBD") {
        hasDummyTeams = true;
        console.log(`❌ ERROR: Match ${match.id} has dummy team`);
      }
    });

    if (!hasByes && !hasDummyTeams) {
      console.log("✅ SUCCESS: No byes or dummy teams found in bracket");
    } else {
      return false;
    }

    console.log("\n🎉 All tests passed! Knockout draw generation works correctly.");
    return true;

  } catch (error) {
    console.error("\n❌ ERROR: Test failed with exception:");
    console.error(error instanceof Error ? error.message : String(error));
    if (error instanceof Error && error.stack) {
      console.error(error.stack);
    }
    return false;
  } finally {
    // Clean up test data
    try {
      await prisma.simulation.deleteMany({
        where: { name: "Test Knockout Simulation" }
      });
      await prisma.user.deleteMany({
        where: { email: "test@knockout.com" }
      });
      await prisma.season.deleteMany({
        where: { id: "test-season-2026" }
      });
      await prisma.competition.deleteMany({
        where: { slug: "test-tournament" }
      });
    } catch (cleanupError) {
      console.log("Cleanup error (may be expected):", cleanupError instanceof Error ? cleanupError.message : String(cleanupError));
    }
  }
}

testKnockoutDraw()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(() => {
    process.exit(1);
  });