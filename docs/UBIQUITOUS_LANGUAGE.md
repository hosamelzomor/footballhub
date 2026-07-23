# FootballHub Ubiquitous Language

This document defines the official shared language for the FootballHub project. Every developer, architect, tester, and AI agent must use these terms consistently throughout the project.

---

## 1. Core Terms

### Tournament
- **Definition**: A football competition instance (e.g., World Cup 2026) that organizes teams, matches, and stages according to defined rules.
- **Business Meaning**: The central organizing concept representing a complete football competition with all its phases and progression rules.
- **When Used**: During tournament planning, execution, and historical reference. Used to define competition structure, participant registration, scheduling, and results tracking.
- **Related Concepts**: Stage, Group, Match, Ruleset, Team, Schedule, DrawResult

### Team
- **Definition**: A national football team participating in tournaments with its squad and performance data.
- **Business Meaning**: Represents a country's football representation in competitions, including players, coaches, and performance statistics.
- **When Used**: During team registration, squad composition, match participation, and performance tracking.
- **Related Concepts**: Player, SquadComposition, TeamStatistics, Match, Tournament

### Player
- **Definition**: An individual football player with independent identity and career.
- **Business Meaning**: Represents a football athlete who can participate in tournaments as part of a national team.
- **When Used**: During squad composition, match participation, event tracking, and performance statistics.
- **Related Concepts**: Team, SquadComposition, PlayerStatistics, MatchEvent

### Match
- **Definition**: An individual football match between two teams with events, results, and statistics.
- **Business Meaning**: The fundamental competition unit where teams compete and results are determined.
- **When Used**: During scheduling, execution, event recording, result calculation, and statistics generation.
- **Related Concepts**: Team, Venue, MatchEvent, MatchStatistics, Lineup, Tournament, Stage

### Stage
- **Definition**: A phase within a tournament with specific rules and progression criteria (e.g., Group Stage, Round of 16).
- **Business Meaning**: Represents a distinct period in the tournament with specific competition format and advancement rules.
- **When Used**: During tournament structure definition, scheduling, progression tracking, and results analysis.
- **Related Concepts**: Tournament, Group, Knockout Stage, Match, Ruleset

### Group
- **Definition**: A collection of teams within a tournament stage that compete against each other.
- **Business Meaning**: Organizes teams into competitive units within group stages for fair competition and progression determination.
- **When Used**: During tournament setup, draw execution, match scheduling, and standing calculation.
- **Related Concepts**: Tournament, Stage, Team, StandingEntry, Match

### Knockout Stage
- **Definition**: A single-elimination tournament phase where teams are eliminated after a loss.
- **Business Meaning**: Represents the elimination portion of a tournament where teams compete in direct elimination matches.
- **When Used**: During tournament structure definition, bracket generation, and progression tracking.
- **Related Concepts**: Stage, Tournament, Bracket, Match

### Simulation
- **Definition**: A probabilistic analysis of tournament outcomes based on defined parameters.
- **Business Meaning**: Provides scenario analysis, probability calculation, and outcome prediction for tournaments.
- **When Used**: During tournament planning, scenario analysis, probability assessment, and decision support.
- **Related Concepts**: Tournament, SimulationRun, SimulationResult, ProbabilityDistribution

### Ruleset
- **Definition**: A complete set of competition rules governing tournament structure, qualification, and progression.
- **Business Meaning**: Defines the regulatory framework that ensures fair and consistent tournament execution.
- **When Used**: During tournament planning, rule validation, progression determination, and tie resolution.
- **Related Concepts**: Tournament, QualificationRule, TieBreaker, RankingFormula, CompetitionFormat

### Schedule
- **Definition**: The organized arrangement of matches within a tournament, including dates, times, and venues.
- **Business Meaning**: Ensures proper match organization, venue allocation, and temporal progression of the tournament.
- **When Used**: During tournament planning, scheduling, rescheduling, and execution tracking.
- **Related Concepts**: Tournament, Match, Venue, Stage

### Standing
- **Definition**: The ranking position of teams based on their performance in a competition.
- **Business Meaning**: Determines team progression, qualification status, and overall tournament performance.
- **When Used**: After match completion, during progression determination, and for tournament analysis.
- **Related Concepts**: Team, Match, StandingEntry, StandingCalculation, TieBreaker

### Ranking
- **Definition**: The ordered list of teams based on their performance metrics and competition rules.
- **Business Meaning**: Provides a clear hierarchy of team performance and determines progression in the tournament.
- **When Used**: During standing calculation, tie resolution, qualification determination, and tournament analysis.
- **Related Concepts**: Standing, Team, Match, TieBreaker, RankingFormula

### TieBreaker
- **Definition**: Rules for determining team rankings when teams have equal performance metrics.
- **Business Meaning**: Ensures deterministic and fair resolution of tied team positions in standings.
- **When Used**: During standing calculation, progression determination, and qualification assessment.
- **Related Concepts**: Standing, Ranking, Ruleset, Team, Match

### Draw
- **Definition**: The procedure for allocating teams to groups or determining knockout matchups.
- **Business Meaning**: Ensures fair and balanced team distribution in the tournament according to seeding and constraints.
- **When Used**: During tournament setup, group allocation, bracket generation, and match scheduling.
- **Related Concepts**: Tournament, Group, Bracket, Seeding, DrawResult, DrawExecution

### Bracket
- **Definition**: The structure of knockout stage matchups showing team progression paths.
- **Business Meaning**: Visualizes the elimination path for teams in knockout stages and determines match pairings.
- **When Used**: During knockout stage planning, match scheduling, and tournament visualization.
- **Related Concepts**: Knockout Stage, Tournament, Match, DrawResult

### Statistics
- **Definition**: Quantitative performance metrics for teams, players, and matches.
- **Business Meaning**: Provides objective measurement of performance, enables analysis, and supports decision-making.
- **When Used**: During match execution, performance analysis, historical reference, and reporting.
- **Related Concepts**: TeamStatistics, PlayerStatistics, MatchStatistics, Match, Team, Player

### Event
- **Definition**: An occurrence during a match that affects the outcome (e.g., goal, card, substitution).
- **Business Meaning**: Captures significant moments in matches that determine results and statistics.
- **When Used**: During match execution, result calculation, statistics generation, and historical reference.
- **Related Concepts**: Match, MatchEvent, GoalScored, CardIssued, SubstitutionMade

### Result
- **Definition**: The final outcome of a match or tournament.
- **Business Meaning**: Determines team performance, progression, and overall competition success.
- **When Used**: After match completion, during standing calculation, progression determination, and historical reference.
- **Related Concepts**: Match, Tournament, Standing, Team

### Seed
- **Definition**: The ranking position of teams used for draw procedures and tournament organization.
- **Business Meaning**: Ensures fair team distribution in groups and brackets based on performance expectations.
- **When Used**: During tournament planning, draw preparation, and group allocation.
- **Related Concepts**: Team, Draw, Tournament, Seeding, DrawResult

### Venue
- **Definition**: The location where matches are played, including stadium and geographic information.
- **Business Meaning**: Provides the physical infrastructure for match execution and determines scheduling constraints.
- **When Used**: During tournament planning, scheduling, match execution, and logistics management.
- **Related Concepts**: Match, Schedule, Tournament

### Qualification
- **Definition**: The process by which teams earn the right to participate in a tournament or progress to subsequent stages.
- **Business Meaning**: Determines which teams can participate in competitions and advance through tournament phases.
- **When Used**: During tournament planning, team registration, progression determination, and rules application.
- **Related Concepts**: Team, Tournament, Ruleset, QualificationRule, Standing

---

## 2. Aggregate Vocabulary

### Tournament (Aggregate Root)
- **Purpose**: Represents a complete football competition with all its stages, groups, and progression rules.
- **Responsibilities**:
  - Manages tournament lifecycle (planning → scheduled → in-progress → completed)
  - Owns competition structure (stages, groups, schedule)
  - Enforces tournament invariants and rules
  - Manages team participation and progression
  - Owns draw results and competition outcomes
- **Official Name**: Tournament
- **Common Aliases NOT to Use**: Competition, Event, Cup

### Match (Aggregate Root)
- **Purpose**: Represents an individual football match with all its events, results, and statistics.
- **Responsibilities**:
  - Manages match lifecycle (scheduled → in-progress → completed)
  - Records match events and statistics
  - Validates match results and lineups
  - Enforces match invariants and rules
  - Owns all match-related data
- **Official Name**: Match
- **Common Aliases NOT to Use**: Fixture, Game, Event

### Team (Aggregate Root)
- **Purpose**: Represents a national team with its performance data during a tournament.
- **Responsibilities**:
  - Manages team registration and participation
  - Tracks squad composition and player availability
  - Maintains team statistics and performance metrics
  - Enforces squad size and eligibility rules
  - References players by identity
- **Official Name**: Team
- **Common Aliases NOT to Use**: Squad, NationalTeam, Side

### Simulation (Aggregate Root)
- **Purpose**: Represents a simulation configuration and its execution results for scenario analysis.
- **Responsibilities**:
  - Manages simulation configuration and parameters
  - Executes simulation runs and generates results
  - Calculates probabilities and outcomes
  - Enforces simulation invariants
  - Owns all simulation data and results
- **Official Name**: Simulation
- **Common Aliases NOT to Use**: Scenario, Projection, Forecast

### Ruleset (Aggregate Root)
- **Purpose**: Represents a complete set of competition rules for a tournament.
- **Responsibilities**:
  - Defines qualification rules and criteria
  - Specifies tiebreaker rules and application
  - Establishes ranking formulas and calculation
  - Enforces competition format and structure
  - Validates rule consistency and compatibility
- **Official Name**: Ruleset
- **Common Aliases NOT to Use**: Regulations, Rulebook, CompetitionRules

---

## 3. Entity Vocabulary

### Tournament (Entity)
- **Identity**: `tournamentId`
- **Lifecycle**: Planning → Scheduled → In Progress → Completed/Cancelled
- **Ownership**: Owns Stages, Groups, Schedule, and DrawResult value objects
- **Description**: The central entity representing a football competition with unique identity and lifecycle.

### Match (Entity)
- **Identity**: `matchId`
- **Lifecycle**: Scheduled → In Progress → Completed/Postponed/Cancelled
- **Ownership**: Owns MatchEvents, MatchStatistics, and Lineup value objects
- **Description**: Represents an individual football match with unique identity and lifecycle.

### Team (Entity)
- **Identity**: `teamId`
- **Lifecycle**: Registered → Active → Completed → Historical
- **Ownership**: Owns TeamStatistics and SquadComposition value objects
- **Description**: Represents a national team with unique identity and performance data.

### Player (Entity)
- **Identity**: `playerId`
- **Lifecycle**: Exists independently of tournaments and teams
- **Ownership**: Referenced by Teams during tournament participation
- **Description**: Represents an individual football player with independent identity and career.

### Stage (Entity)
- **Identity**: `stageId`
- **Lifecycle**: Upcoming → In Progress → Completed
- **Ownership**: Owned by Tournament
- **Description**: Represents a phase within a tournament with specific rules and progression criteria.

### Group (Entity)
- **Identity**: `groupId`
- **Lifecycle**: Created during tournament setup → Active → Completed
- **Ownership**: Owned by Tournament
- **Description**: Represents a collection of teams within a tournament stage for competition organization.

### Simulation (Entity)
- **Identity**: `simulationId`
- **Lifecycle**: Configured → Executing → Completed
- **Ownership**: Owns SimulationRuns and SimulationResult value objects
- **Description**: Represents a simulation configuration with unique identity and execution lifecycle.

### SimulationRun (Entity)
- **Identity**: `runId`
- **Lifecycle**: Created during simulation execution → Completed
- **Ownership**: Owned by Simulation
- **Description**: Represents an individual execution of a simulation with unique identity.

### Ruleset (Entity)
- **Identity**: `rulesetId`
- **Lifecycle**: Created during tournament planning → Applied → Immutable
- **Ownership**: Owns QualificationRules, TieBreakers, and RankingFormulas value objects
- **Description**: Represents a set of competition rules with unique identity and lifecycle.

---

## 4. Value Object Vocabulary

### CompetitionFormat
- **Purpose**: Describes the structure of a tournament including group stage and knockout stage formats.
- **Immutability**: Yes
- **Owner**: Tournament
- **Description**: Defines how the tournament is organized in terms of groups, stages, and progression rules.

### TournamentStatus
- **Purpose**: Represents the current state of a tournament's lifecycle.
- **Immutability**: No (changes with lifecycle progression)
- **Owner**: Tournament
- **Description**: Tracks the progression of a tournament through its various phases.

### MatchStatus
- **Purpose**: Represents the current state of a match's lifecycle.
- **Immutability**: No (changes with lifecycle progression)
- **Owner**: Match
- **Description**: Tracks the progression of a match from scheduling to completion.

### MatchStatistics
- **Purpose**: Contains statistical data about a match including possession, shots, fouls, etc.
- **Immutability**: Yes (created when match completes)
- **Owner**: Match
- **Description**: Provides quantitative performance metrics for match analysis.

### MatchEvent
- **Purpose**: Represents an event that occurred during a match (goal, card, substitution, etc.).
- **Immutability**: Yes
- **Owner**: Match
- **Description**: Captures significant moments in a match that affect results and statistics.

### PlayerStatistics
- **Purpose**: Contains performance metrics for an individual player.
- **Immutability**: Yes (for a specific match/tournament)
- **Owner**: Player
- **Description**: Tracks individual player performance in matches and tournaments.

### TeamStatistics
- **Purpose**: Contains performance metrics for a team in a tournament.
- **Immutability**: Yes (for a specific tournament)
- **Owner**: Team
- **Description**: Tracks team performance across matches in a tournament.

### Lineup
- **Purpose**: Represents the team composition for a specific match.
- **Immutability**: Yes (for a specific match)
- **Owner**: Match
- **Description**: Defines which players are participating in a match and their positions.

### Venue
- **Purpose**: Represents the location where matches are played.
- **Immutability**: Yes
- **Owner**: Referenced by Match
- **Description**: Provides physical infrastructure information for match execution.

### QualificationRule
- **Purpose**: Defines rules for team qualification to tournaments or subsequent stages.
- **Immutability**: Yes
- **Owner**: Ruleset
- **Description**: Establishes criteria and thresholds for team progression.

### TieBreaker
- **Purpose**: Defines rules for breaking ties in team standings.
- **Immutability**: Yes
- **Owner**: Ruleset
- **Description**: Provides deterministic resolution for tied team positions.

### RankingFormula
- **Purpose**: Defines the formula for calculating team rankings.
- **Immutability**: Yes
- **Owner**: Ruleset
- **Description**: Establishes how team performance is quantified and ordered.

### SimulationConfiguration
- **Purpose**: Contains parameters for running a simulation.
- **Immutability**: Yes (after simulation starts)
- **Owner**: Simulation
- **Description**: Defines the settings and constraints for simulation execution.

### SimulationResult
- **Purpose**: Contains outcomes of a simulation run.
- **Immutability**: Yes
- **Owner**: SimulationRun
- **Description**: Provides probabilistic outcomes and statistics from simulation execution.

### StandingEntry
- **Purpose**: Represents an individual team's ranking in a standings table.
- **Immutability**: Yes (for a specific update)
- **Owner**: StandingCalculation (Domain Process)
- **Description**: Provides team position, points, and performance metrics in standings.

### GroupAllocation
- **Purpose**: Represents team assignments to groups in a tournament.
- **Immutability**: Yes
- **Owner**: DrawExecution (Domain Process)
- **Description**: Defines which teams are assigned to which groups after a draw.

### Bracket
- **Purpose**: Represents the knockout tournament structure showing matchups and progression.
- **Immutability**: Yes
- **Owner**: DrawExecution (Domain Process)
- **Description**: Visualizes the elimination path for teams in knockout stages.

### Seeding
- **Purpose**: Represents team seeding information for draw procedures.
- **Immutability**: Yes
- **Owner**: Tournament (as part of draw preparation)
- **Description**: Provides ranking positions for fair team distribution in draws.

### DrawResult
- **Purpose**: Represents the outcome of a tournament draw procedure.
- **Immutability**: Yes
- **Owner**: Tournament (as result of DrawExecution process)
- **Description**: Contains group allocations, bracket structure, and draw metadata.

---

## 5. Domain Events

### TournamentCreated
- **Meaning**: A new tournament has been created in the system.
- **When it Occurs**: During tournament planning phase when initial tournament configuration is saved.
- **Publisher**: Tournament Aggregate
- **Consumers**: Scheduling systems, team registration systems, rules configuration systems

### TournamentStarted
- **Meaning**: The tournament has officially begun.
- **When it Occurs**: When the first match of the tournament is scheduled to start.
- **Publisher**: Tournament Aggregate
- **Consumers**: Match execution systems, standing calculation systems, reporting systems

### TournamentCompleted
- **Meaning**: The tournament has officially ended.
- **When it Occurs**: When all matches are completed and final results are determined.
- **Publisher**: Tournament Aggregate
- **Consumers**: Historical archiving systems, reporting systems, analytics systems

### StageStarted
- **Meaning**: A new stage of the tournament has begun.
- **When it Occurs**: When the first match of a stage is scheduled to start.
- **Publisher**: Tournament Aggregate
- **Consumers**: Match scheduling systems, standing calculation systems, reporting systems

### StageCompleted
- **Meaning**: A stage of the tournament has ended.
- **When it Occurs**: When all matches of a stage are completed.
- **Publisher**: Tournament Aggregate
- **Consumers**: Progression systems, standing calculation systems, reporting systems

### MatchScheduled
- **Meaning**: A match has been scheduled with date, time, and venue.
- **When it Occurs**: During tournament scheduling when match details are finalized.
- **Publisher**: Tournament Aggregate
- **Consumers**: Team preparation systems, venue management systems, reporting systems

### DrawExecuted
- **Meaning**: A tournament draw has been performed and results are available.
- **When it Occurs**: After the draw procedure is completed and group allocations/brackets are determined.
- **Publisher**: Tournament Aggregate
- **Consumers**: Match scheduling systems, team preparation systems, reporting systems

### MatchStarted
- **Meaning**: A match has officially begun.
- **When it Occurs**: When the referee starts the match.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, statistics systems, reporting systems

### MatchPaused
- **Meaning**: A match has been temporarily paused.
- **When it Occurs**: When the referee stops play due to weather, injury, or other reasons.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, reporting systems

### MatchResumed
- **Meaning**: A paused match has been restarted.
- **When it Occurs**: When the referee restarts play after a pause.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, reporting systems

### MatchCompleted
- **Meaning**: A match has officially ended.
- **When it Occurs**: When the referee ends the match and final result is determined.
- **Publisher**: Match Aggregate
- **Consumers**: Standing calculation systems, statistics systems, reporting systems, progression systems

### GoalScored
- **Meaning**: A goal has been scored in a match.
- **When it Occurs**: When a player scores a goal during match play.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, statistics systems, reporting systems

### CardIssued
- **Meaning**: A card (yellow or red) has been shown to a player.
- **When it Occurs**: When a referee shows a card to a player during match play.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, statistics systems, reporting systems, disciplinary systems

### SubstitutionMade
- **Meaning**: A player substitution has occurred in a match.
- **When it Occurs**: When a player is replaced by another during match play.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, statistics systems, reporting systems

### PenaltyAwarded
- **Meaning**: A penalty has been awarded in a match.
- **When it Occurs**: When a referee awards a penalty kick during match play.
- **Publisher**: Match Aggregate
- **Consumers**: Live tracking systems, statistics systems, reporting systems

### TeamRegistered
- **Meaning**: A team has been registered for a tournament.
- **When it Occurs**: When a team is officially confirmed to participate in a tournament.
- **Publisher**: Team Aggregate
- **Consumers**: Tournament management systems, scheduling systems, reporting systems

### SquadUpdated
- **Meaning**: A team's squad composition has been updated.
- **When it Occurs**: When players are added, removed, or modified in a team's tournament squad.
- **Publisher**: Team Aggregate
- **Consumers**: Match preparation systems, reporting systems, statistics systems

### PlayerInjured
- **Meaning**: A player has been reported as injured.
- **When it Occurs**: When a player injury is officially reported.
- **Publisher**: Team Aggregate
- **Consumers**: Squad management systems, match preparation systems, reporting systems

### PlayerRecovered
- **Meaning**: An injured player has recovered.
- **When it Occurs**: When a player is cleared to return to play after injury.
- **Publisher**: Team Aggregate
- **Consumers**: Squad management systems, match preparation systems, reporting systems

### CoachChanged
- **Meaning**: A team's coach has changed.
- **When it Occurs**: When a new coach is officially appointed for a team.
- **Publisher**: Team Aggregate
- **Consumers**: Reporting systems, historical tracking systems

### StandingsUpdated
- **Meaning**: Team standings have been recalculated based on match results.
- **When it Occurs**: After match completion when standing calculation is performed.
- **Publisher**: StandingCalculation (Domain Process)
- **Consumers**: Progression systems, reporting systems, team preparation systems

### TeamQualified
- **Meaning**: A team has qualified for the next stage of the tournament.
- **When it Occurs**: When standing calculation determines a team has met progression criteria.
- **Publisher**: StandingCalculation (Domain Process)
- **Consumers**: Match scheduling systems, team preparation systems, reporting systems

### TeamEliminated
- **Meaning**: A team has been eliminated from the tournament.
- **When it Occurs**: When standing calculation or match result determines a team cannot progress.
- **Publisher**: StandingCalculation (Domain Process) or Match Aggregate
- **Consumers**: Reporting systems, historical tracking systems

### SimulationConfigured
- **Meaning**: A simulation has been configured with parameters.
- **When it Occurs**: When simulation parameters are defined and saved.
- **Publisher**: Simulation Aggregate
- **Consumers**: Simulation execution systems, reporting systems

### SimulationStarted
- **Meaning**: A simulation has begun execution.
- **When it Occurs**: When simulation runs are initiated.
- **Publisher**: Simulation Aggregate
- **Consumers**: Monitoring systems, reporting systems

### SimulationCompleted
- **Meaning**: A simulation has finished execution.
- **When it Occurs**: When all simulation runs are completed and results are available.
- **Publisher**: Simulation Aggregate
- **Consumers**: Analysis systems, reporting systems, decision support systems

### SimulationRunCompleted
- **Meaning**: An individual simulation run has completed.
- **When it Occurs**: When a single execution of a simulation finishes.
- **Publisher**: SimulationRun Entity
- **Consumers**: Result aggregation systems, analysis systems

---

## 6. Commands

### CreateTournament
- **Purpose**: Initiates the creation of a new tournament.
- **Parameters**: tournamentName, startDate, endDate, competitionFormat, rulesetId

### RegisterTeam
- **Purpose**: Registers a team for participation in a tournament.
- **Parameters**: tournamentId, teamId, squadComposition

### GenerateSchedule
- **Purpose**: Creates the match schedule for a tournament.
- **Parameters**: tournamentId, venueConstraints

### StartTournament
- **Purpose**: Officially begins a tournament.
- **Parameters**: tournamentId

### ExecuteDraw
- **Purpose**: Performs the tournament draw procedure.
- **Parameters**: tournamentId, seedingInformation, constraints

### StartMatch
- **Purpose**: Officially begins a match.
- **Parameters**: matchId, homeLineup, awayLineup

### PauseMatch
- **Purpose**: Temporarily pauses a match.
- **Parameters**: matchId, reason

### ResumeMatch
- **Purpose**: Restarts a paused match.
- **Parameters**: matchId

### FinishMatch
- **Purpose**: Officially ends a match and records the result.
- **Parameters**: matchId, finalScore, matchEvents, statistics

### RecordGoal
- **Purpose**: Records a goal scored in a match.
- **Parameters**: matchId, minute, playerId, assistPlayerId, teamId

### IssueCard
- **Purpose**: Records a card shown to a player.
- **Parameters**: matchId, minute, playerId, teamId, cardType

### MakeSubstitution
- **Purpose**: Records a player substitution in a match.
- **Parameters**: matchId, minute, teamId, playerOutId, playerInId

### AwardPenalty
- **Purpose**: Records a penalty awarded in a match.
- **Parameters**: matchId, minute, teamId, reason

### UpdateSquad
- **Purpose**: Updates a team's squad composition.
- **Parameters**: teamId, tournamentId, playerAdditions, playerRemovals

### ReportInjury
- **Purpose**: Reports a player injury.
- **Parameters**: teamId, playerId, injuryType, expectedRecoveryTime

### ClearInjury
- **Purpose**: Clears a player's injury status.
- **Parameters**: teamId, playerId

### ChangeCoach
- **Purpose**: Changes a team's coach.
- **Parameters**: teamId, newCoachId

### ConfigureSimulation
- **Purpose**: Sets up a simulation with parameters.
- **Parameters**: tournamentId, simulationType, fidelityLevel, numberOfRuns, parameters

### RunSimulation
- **Purpose**: Executes a simulation.
- **Parameters**: simulationId

### CalculateStandings
- **Purpose**: Recalculates team standings based on current match results.
- **Parameters**: tournamentId, stageId

---

## 7. Domain Services

### TournamentSchedulingService
- **Responsibilities**:
  - Generates match schedules respecting venue availability and constraints
  - Handles scheduling conflicts and rescheduling
  - Validates schedules against tournament rules and format
  - Manages temporal progression of tournaments

### StandingCalculation (Domain Process)
- **Responsibilities**:
  - Calculates team points based on match results
  - Applies tiebreaker rules when teams are tied
  - Determines qualification status and progression
  - Generates StandingEntry value objects for ranking tables
  - Validates standings against tournament rules

### DrawExecution (Domain Process)
- **Responsibilities**:
  - Performs group allocation respecting seeding and constraints
  - Generates knockout brackets for elimination stages
  - Validates draw results for fairness and balance
  - Handles manual overrides for special cases
  - Produces DrawResult, GroupAllocation, and Bracket value objects

### SimulationExecutionService
- **Responsibilities**:
  - Executes tournament simulations based on configuration
  - Generates probabilistic outcomes and scenarios
  - Calculates confidence intervals and statistical distributions
  - Validates simulation results against tournament data
  - Provides analysis and visualization of simulation outcomes

### RuleValidationService
- **Responsibilities**:
  - Validates ruleset consistency and non-contradiction
  - Checks rule compatibility with competition format
  - Validates tiebreaker determinism and completeness
  - Ensures rule enforcement throughout tournament execution
  - Provides rule interpretation and application guidance

---

## 8. Repository Names

### TournamentRepository
- **Purpose**: Manages persistence and retrieval of Tournament aggregates.
- **Responsibilities**:
  - Stores and retrieves tournament instances
  - Manages tournament lifecycle state
  - Provides query capabilities for tournaments by status, date, etc.
  - Maintains tournament ownership of stages, groups, and schedule

### MatchRepository
- **Purpose**: Manages persistence and retrieval of Match aggregates.
- **Responsibilities**:
  - Stores and retrieves match instances
  - Manages match lifecycle state
  - Provides query capabilities for matches by tournament, stage, team, etc.
  - Maintains match ownership of events, statistics, and lineups

### TeamRepository
- **Purpose**: Manages persistence and retrieval of Team aggregates.
- **Responsibilities**:
  - Stores and retrieves team instances
  - Manages team participation in tournaments
  - Provides query capabilities for teams by tournament, status, etc.
  - Maintains team ownership of statistics and squad composition

### SimulationRepository
- **Purpose**: Manages persistence and retrieval of Simulation aggregates.
- **Responsibilities**:
  - Stores and retrieves simulation instances
  - Manages simulation execution state
  - Provides query capabilities for simulations by tournament, status, etc.
  - Maintains simulation ownership of runs and results

### RulesetRepository
- **Purpose**: Manages persistence and retrieval of Ruleset aggregates.
- **Responsibilities**:
  - Stores and retrieves ruleset instances
  - Manages rule application to tournaments
  - Provides query capabilities for rulesets by tournament, version, etc.
  - Maintains ruleset ownership of qualification rules, tiebreakers, and ranking formulas

---

## 9. Naming Rules

### General Naming Conventions
- **Aggregates**: Singular (Tournament, Match, Team, Simulation, Ruleset)
- **Entities**: Singular (Tournament, Match, Team, Player, Stage, Group)
- **Value Objects**: Singular (CompetitionFormat, MatchStatistics, StandingEntry)
- **Domain Events**: Past tense (TournamentCreated, MatchCompleted, GoalScored)
- **Commands**: Imperative (CreateTournament, StartMatch, FinishMatch)
- **Repositories**: XxxRepository (TournamentRepository, MatchRepository)
- **Domain Services**: XxxService (TournamentSchedulingService, SimulationExecutionService)
- **Enums**: XxxStatus (TournamentStatus, MatchStatus)
- **IDs**: XxxId (tournamentId, matchId, teamId, playerId)

### Specific Naming Rules
- Use "Tournament" instead of "Competition" or "Event"
- Use "Match" instead of "Fixture" or "Game"
- Use "Stage" instead of "Phase" or "Round"
- Use "Group" instead of "Pool" or "League"
- Use "Knockout Stage" instead of "Elimination Stage" or "Playoff"
- Use "Draw" instead of "Lottery" or "Allocation"
- Use "Standing" instead of "Ranking" or "Table" (except in StandingEntry)
- Use "Statistics" instead of "Stats" or "Metrics"
- Use "Event" instead of "Incident" or "Occurrence"
- Use "Result" instead of "Outcome" or "Score"
- Use "Seed" instead of "Rank" or "Position" (in draw context)
- Use "Venue" instead of "Stadium" or "Location"

---

## 10. Forbidden Terms

### Fixture vs Match
- **Official Term**: Match
- **Forbidden Term**: Fixture
- **Reason**: "Match" is the standard football terminology used by FIFA and football organizations worldwide.

### Competition vs Tournament
- **Official Term**: Tournament
- **Forbidden Term**: Competition
- **Reason**: "Tournament" specifically describes organized football competitions with multiple matches and stages.

### StandingTable vs Standings
- **Official Term**: Standings
- **Forbidden Term**: StandingTable
- **Reason**: "Standings" is the standard term in football, while "StandingTable" is redundant.

### DrawResult vs Draw
- **Official Term**: DrawResult
- **Forbidden Term**: Draw (when referring to the outcome)
- **Reason**: "Draw" can be ambiguous - it can mean the process or the result. "DrawResult" is specific.

### Game vs Match
- **Official Term**: Match
- **Forbidden Term**: Game
- **Reason**: "Match" is the proper football terminology used in official regulations and reporting.

### Squad vs Team
- **Official Term**: Team
- **Forbidden Term**: Squad (when referring to the national representation)
- **Reason**: "Team" represents the national football representation, while "Squad" refers to the specific player selection.

### Side vs Team
- **Official Term**: Team
- **Forbidden Term**: Side
- **Reason**: "Team" is the standard and professional term used in football.

### Cup vs Tournament
- **Official Term**: Tournament
- **Forbidden Term**: Cup
- **Reason**: "Tournament" is more general and appropriate for all types of football competitions, not just those with a physical trophy.

### League vs Group
- **Official Term**: Group
- **Forbidden Term**: League
- **Reason**: "Group" specifically describes the organizational unit in tournament group stages, while "League" implies a different competition format.

### Playoff vs Knockout Stage
- **Official Term**: Knockout Stage
- **Forbidden Term**: Playoff
- **Reason**: "Knockout Stage" is the standard FIFA terminology for elimination phases in tournaments.

### Lottery vs Draw
- **Official Term**: Draw
- **Forbidden Term**: Lottery
- **Reason**: "Draw" is the official term used in football regulations and reporting.

### Metrics vs Statistics
- **Official Term**: Statistics
- **Forbidden Term**: Metrics
- **Reason**: "Statistics" is the standard term used in football performance measurement and reporting.

### Incident vs Event
- **Official Term**: Event
- **Forbidden Term**: Incident
- **Reason**: "Event" is the proper term for match occurrences like goals, cards, and substitutions.