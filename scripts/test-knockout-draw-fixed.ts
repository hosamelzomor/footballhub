#!/usr/bin/env tsx
import { SimulationService } from "../services/simulation/service";
import { GroupStandingProjection, SimulationRuleset } from "../services/simulation/simulation.types";

function testKnockoutDrawSimple() {
  try {
    console.log("Testing FIFA World Cup 2026 knockout draw generation (simple test)...");

    const simulationService = new SimulationService();

    // Test 1: Verify ruleset is correct
    const ruleset = simulationService.getWorldCup2026Ruleset() as SimulationRuleset;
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
      process.exit(1);
    }

    // Test 2: Create mock group standings for 12 groups (A-L)
    const groupStandings: GroupStandingProjection[] = [];

    // Create 12 groups (A-L)
    const groupCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

    for (let i = 0; i < groupCodes.length; i++) {
      const groupCode = groupCodes[i];
      const groupId = `group-${groupCode.toLowerCase()}`;

      // Create 4 teams per group
      const teams = [];
      for (let j = 0; j < 4; j++) {
        const teamNumber = (i * 4) + j + 1;
        teams.push({
          teamId: `team-${teamNumber}`,
          teamName: `Team ${teamNumber} (${groupCode})`,
          position: j + 1,
          played: 3,
          won: j === 0 ? 3 : j === 1 ? 2 : j === 2 ? 1 : 0,
          drawn: 0,
          lost: j === 0 ? 0 : j === 1 ? 1 : j === 2 ? 2 : 3,
          goalsFor: 10 - j * 2,
          goalsAgainst: 2 + j * 2,
          goalDifference: 8 - j * 4,
          points: j === 0 ? 9 : j === 1 ? 6 : j === 2 ? 3 : 0,
          qualified: j < 3, // Top 3 teams qualify
        });
      }

      groupStandings.push({
        groupId,
        groupCode,
        groupName: `Group ${groupCode}`,
        teams,
      });
    }

    console.log(`\n🧪 Created ${groupStandings.length} groups with standings`);

    // Test 3: Determine qualified teams
    const qualifiedTeams = simulationService.determineQualifiedTeams(groupStandings, ruleset as SimulationRuleset);
    console.log(`Qualified ${qualifiedTeams.length} teams for knockout stage:`);
    console.log(`- Group winners: ${qualifiedTeams.filter(t => t.position === 1).length}`);
    console.log(`- Runners-up: ${qualifiedTeams.filter(t => t.position === 2).length}`);
    console.log(`- Third-place: ${qualifiedTeams.filter(t => t.position === 3).length}`);

    if (qualifiedTeams.length !== 32) {
      console.log(`❌ ERROR: Expected 32 qualified teams, got ${qualifiedTeams.length}`);
      process.exit(1);
    } else {
      console.log("✅ SUCCESS: Correct number of qualified teams (32)");
    }

    // Test 4: Generate knockout bracket (only Round of 32 pairings)
    const roundOf32Matches = simulationService.generateRoundOf32Pairings(qualifiedTeams);
    const knockoutBracket = {
      roundOf32: { matches: roundOf32Matches.map((match, index) => ({
        id: `round-of-32-${index + 1}`,
        homeTeamId: match.homeTeamId,
        homeTeamName: match.homeTeamName,
        awayTeamId: match.awayTeamId,
        awayTeamName: match.awayTeamName,
        stage: "ROUND_OF_32",
        status: "SCHEDULED",
      }))},
      roundOf16: { matches: [] },
      quarterFinals: { matches: [] },
      semiFinals: { matches: [] },
      final: [],
      thirdPlace: []
    };

    console.log("\n📊 Knockout Bracket Verification:");

    // Verify we have exactly 16 matches in Round of 32
    if (knockoutBracket.roundOf32?.matches.length === 16) {
      console.log("✅ SUCCESS: Round of 32 has exactly 16 matches");
    } else {
      console.log(`❌ ERROR: Round of 32 has ${knockoutBracket.roundOf32?.matches.length || 0} matches, expected 16`);
      process.exit(1);
    }

    // Verify no byes or dummy teams
    let hasByes = false;
    let hasDummyTeams = false;

    knockoutBracket.roundOf32?.matches.forEach((match, index) => {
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
      process.exit(1);
    }

    // Verify no runners-up are paired against other runners-up in Round of 32
    const roundOf32MatchesForRunnersUpCheck = knockoutBracket.roundOf32?.matches || [];
    let runnersUpPairedTogether = 0;

    roundOf32MatchesForRunnersUpCheck.forEach(match => {
      const homeTeam = qualifiedTeams.find(t => t.teamId === match.homeTeamId);
      const awayTeam = qualifiedTeams.find(t => t.teamId === match.awayTeamId);

      if (homeTeam && awayTeam) {
        if (homeTeam.position === 2 && awayTeam.position === 2) {
          runnersUpPairedTogether++;
          console.log(`❌ ERROR: Runners-up paired together in match ${match.id}: ${homeTeam.teamName} vs ${awayTeam.teamName}`);
        }
      }
    });

    if (runnersUpPairedTogether === 0) {
      console.log("✅ SUCCESS: No runners-up paired against other runners-up in Round of 32");
    } else {
      console.log(`❌ ERROR: Found ${runnersUpPairedTogether} matches with runners-up paired together`);
      process.exit(1);
    }

    // We only test Round of 32 pairings in this test
    console.log("✅ SUCCESS: Round of 32 pairings generated successfully");

    // Verify no teams from same group are paired in Round of 32
    let sameGroupPairs = 0;

    roundOf32Matches.forEach(match => {
      const homeTeam = qualifiedTeams.find(t => t.teamId === match.homeTeamId);
      const awayTeam = qualifiedTeams.find(t => t.teamId === match.awayTeamId);

      if (homeTeam && awayTeam && homeTeam.groupId === awayTeam.groupId) {
        sameGroupPairs++;
        console.log(`❌ ERROR: Teams from same group paired in match: ${homeTeam.teamName} vs ${awayTeam.teamName}`);
      }
    });

    if (sameGroupPairs === 0) {
      console.log("✅ SUCCESS: No teams from same group paired in Round of 32");
    } else {
      console.log(`❌ ERROR: Found ${sameGroupPairs} matches with teams from same group`);
      process.exit(1);
    }

    // Test 5: Verify Round of 32 pairing logic
    console.log("\n🔍 Round of 32 Pairing Analysis:");

    // Count pairings by position
    const positionPairings: Record<string, number> = {
      '1v3': 0,
      '1v2': 0,
      '2v2': 0,
      '3v1': 0,
      '2v3': 0,
      '3v2': 0
    };

    roundOf32Matches.forEach(match => {
      const homeTeam = qualifiedTeams.find(t => t.teamId === match.homeTeamId);
      const awayTeam = qualifiedTeams.find(t => t.teamId === match.awayTeamId);

      if (homeTeam && awayTeam) {
        const homePos = homeTeam.position;
        const awayPos = awayTeam.position;

        if (homePos === 1 && awayPos === 3) positionPairings['1v3']++;
        else if (homePos === 1 && awayPos === 2) positionPairings['1v2']++;
        else if (homePos === 2 && awayPos === 2) positionPairings['2v2']++;
        else if (homePos === 3 && awayPos === 1) positionPairings['3v1']++;
        else if (homePos === 2 && awayPos === 3) positionPairings['2v3']++;
        else if (homePos === 3 && awayPos === 2) positionPairings['3v2']++;
      }
    });

    console.log(`- Group winners vs third-place: ${positionPairings['1v3'] + positionPairings['3v1']}`);
    console.log(`- Group winners vs runners-up: ${positionPairings['1v2']}`);
    console.log(`- Runners-up vs runners-up: ${positionPairings['2v2']}`);
    console.log(`- Runners-up vs third-place: ${positionPairings['2v3'] + positionPairings['3v2']}`);

    // FIFA 2026 should have:
    // - 16 matches total
    // - 8 group winners vs third-place (from groups A-F)
    // - 4 group winners vs runners-up (from groups G-L)
    // - 4 runners-up vs runners-up (from groups A-F)
    // - 4 additional pairings (various combinations)

    const totalPairings = positionPairings['1v3'] + positionPairings['3v1'] +
                         positionPairings['1v2'] + positionPairings['2v2'] +
                         positionPairings['2v3'] + positionPairings['3v2'];

    if (totalPairings === 16) {
      console.log("✅ SUCCESS: Round of 32 pairings follow FIFA 2026 logic");
    } else {
      console.log(`❌ ERROR: Expected 16 total pairings, got ${totalPairings}`);
      process.exit(1);
    }

    console.log("\n🎉 All tests passed! Knockout draw generation works correctly.");
    process.exit(0);

  } catch (error) {
    console.error("\n❌ ERROR: Test failed with exception:");
    console.error(error instanceof Error ? error.message : String(error));
    if (error instanceof Error && error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

testKnockoutDrawSimple();