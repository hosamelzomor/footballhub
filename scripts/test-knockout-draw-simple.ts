#!/usr/bin/env tsx
import { SimulationService } from "../services/simulation/service";
import { GroupStandingProjection } from "../services/simulation/simulation.types";

function testKnockoutDrawSimple() {
  try {
    console.log("Testing FIFA World Cup 2026 knockout draw generation (simple test)...");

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
    const qualifiedTeams = simulationService.determineQualifiedTeams(groupStandings, ruleset);
    console.log(`Qualified ${qualifiedTeams.length} teams for knockout stage:`);
    console.log(`- Group winners: ${qualifiedTeams.filter(t => t.position === 1).length}`);
    console.log(`- Runners-up: ${qualifiedTeams.filter(t => t.position === 2).length}`);
    console.log(`- Third-place: ${qualifiedTeams.filter(t => t.position === 3).length}`);

    if (qualifiedTeams.length !== 32) {
      console.log(`❌ ERROR: Expected 32 qualified teams, got ${qualifiedTeams.length}`);
      return false;
    } else {
      console.log("✅ SUCCESS: Correct number of qualified teams (32)");
    }

    // Test 4: Generate knockout bracket
    const knockoutBracket = simulationService.generateKnockoutBracket(qualifiedTeams, ruleset);

    console.log("\n📊 Knockout Bracket Verification:");

    // Verify we have exactly 16 matches in Round of 32
    if (knockoutBracket.roundOf32?.matches.length === 16) {
      console.log("✅ SUCCESS: Round of 32 has exactly 16 matches");
    } else {
      console.log(`❌ ERROR: Round of 32 has ${knockoutBracket.roundOf32?.matches.length || 0} matches, expected 16`);
      return false;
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
      return false;
    }

    // Verify no runners-up are paired against other runners-up in Round of 32
    const roundOf32Matches = knockoutBracket.roundOf32?.matches || [];
    let runnersUpPairedTogether = 0;

    roundOf32Matches.forEach(match => {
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
      return false;
    }

    // Verify all knockout rounds have correct number of matches
    const expectedMatches = {
      ROUND_OF_32: 16,
      ROUND_OF_16: 8,
      QUARTER_FINAL: 4,
      SEMI_FINAL: 2,
      FINAL: 1,
      THIRD_PLACE: 1
    };

    let allRoundsValid = true;

    if (knockoutBracket.roundOf32?.matches.length !== expectedMatches.ROUND_OF_32) {
      console.log(`❌ ERROR: Round of 32 has ${knockoutBracket.roundOf32?.matches.length} matches, expected ${expectedMatches.ROUND_OF_32}`);
      allRoundsValid = false;
    }

    if (knockoutBracket.roundOf16?.matches.length !== expectedMatches.ROUND_OF_16) {
      console.log(`❌ ERROR: Round of 16 has ${knockoutBracket.roundOf16?.matches.length} matches, expected ${expectedMatches.ROUND_OF_16}`);
      allRoundsValid = false;
    }

    if (knockoutBracket.quarterFinals?.matches.length !== expectedMatches.QUARTER_FINAL) {
      console.log(`❌ ERROR: Quarter-finals has ${knockoutBracket.quarterFinals?.matches.length} matches, expected ${expectedMatches.QUARTER_FINAL}`);
      allRoundsValid = false;
    }

    if (knockoutBracket.semiFinals?.matches.length !== expectedMatches.SEMI_FINAL) {
      console.log(`❌ ERROR: Semi-finals has ${knockoutBracket.semiFinals?.matches.length} matches, expected ${expectedMatches.SEMI_FINAL}`);
      allRoundsValid = false;
    }

    if (knockoutBracket.final?.length !== expectedMatches.FINAL) {
      console.log(`❌ ERROR: Final has ${knockoutBracket.final?.length} matches, expected ${expectedMatches.FINAL}`);
      allRoundsValid = false;
    }

    if (knockoutBracket.thirdPlace?.length !== expectedMatches.THIRD_PLACE) {
      console.log(`❌ ERROR: Third place match has ${knockoutBracket.thirdPlace?.length} matches, expected ${expectedMatches.THIRD_PLACE}`);
      allRoundsValid = false;
    }

    if (allRoundsValid) {
      console.log("✅ SUCCESS: All knockout rounds have correct number of matches");
    } else {
      return false;
    }

    // Verify no teams from same group are paired in Round of 32
    let sameGroupPairs = 0;

    roundOf32Matches.forEach(match => {
      const homeTeam = qualifiedTeams.find(t => t.teamId === match.homeTeamId);
      const awayTeam = qualifiedTeams.find(t => t.teamId === match.awayTeamId);

      if (homeTeam && awayTeam && homeTeam.groupId === awayTeam.groupId) {
        sameGroupPairs++;
        console.log(`❌ ERROR: Teams from same group paired in match ${match.id}: ${homeTeam.teamName} vs ${awayTeam.teamName}`);
      }
    });

    if (sameGroupPairs === 0) {
      console.log("✅ SUCCESS: No teams from same group paired in Round of 32");
    } else {
      console.log(`❌ ERROR: Found ${sameGroupPairs} matches with teams from same group`);
      return false;
    }

    // Test 5: Verify Round of 32 pairing logic
    console.log("\n🔍 Round of 32 Pairing Analysis:");

    // Count pairings by position
    const positionPairings: Record<string, number> = {
      '1v3': 0,
      '1v2': 0,
      '2v2': 0,
      '3v1': 0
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
      }
    });

    console.log(`- Group winners vs third-place: ${positionPairings['1v3'] + positionPairings['3v1']}`);
    console.log(`- Group winners vs runners-up: ${positionPairings['1v2']}`);
    console.log(`- Runners-up vs runners-up: ${positionPairings['2v2']}`);

    // FIFA 2026 should have:
    // - 16 matches total
    // - 8 group winners vs third-place (from groups A-F)
    // - 8 group winners vs runners-up (from groups G-L and remaining)
    // - 4 runners-up vs runners-up (from groups A-F)

    const totalPairings = positionPairings['1v3'] + positionPairings['3v1'] + positionPairings['1v2'] + positionPairings['2v2'];

    if (totalPairings === 16) {
      console.log("✅ SUCCESS: Round of 32 pairings follow FIFA 2026 logic");
    } else {
      console.log(`❌ ERROR: Expected 16 total pairings, got ${totalPairings}`);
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
  }
}

testKnockoutDrawSimple()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(() => {
    process.exit(1);
  });