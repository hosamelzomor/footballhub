# FootballHub Domain Model V2 - Domain-Driven Design

## 1. Introduction

This document presents a refined domain-driven design model for FootballHub, focusing on the core domain concepts, boundaries, aggregates, entities, and value objects that represent the football tournament domain. This model is implementation-agnostic and focuses solely on the business domain, its invariants, and the appropriate modeling of domain concepts according to DDD principles.

Key refinements in this version:

1. **Aggregate Root Re-evaluation**: StandingTable and TournamentDraw have been removed as Aggregate Roots and are now modeled as domain processes that produce value objects
2. **Consistent Ownership**: Stage and Group are consistently modeled as owned entities within the Tournament aggregate
3. **Player Independence**: Players are clarified as having independent identity and existence outside of Team context
4. **Domain Processes**: Standing calculation and draw execution are modeled as domain processes rather than aggregates
5. **Clear Ownership Tree**: Added comprehensive aggregate ownership hierarchy
6. **Removed Non-Domain Content**: Eliminated future extensibility and glossary sections
# FootballHub Domain Model V2 - Domain-Driven Design

## 1. Introduction

This document presents a refined domain-driven design model for FootballHub, focusing on the core domain concepts, boundaries, aggregates, entities, and value objects that represent the football tournament domain. This model is implementation-agnostic and focuses solely on the business domain, its invariants, and the appropriate modeling of domain concepts according to DDD principles.

Key refinements in this version:

1. **Aggregate Root Re-evaluation**: StandingTable and TournamentDraw have been removed as Aggregate Roots and are now modeled as domain processes (StandingCalculation and DrawExecution) that produce value objects
2. **Consistent Ownership**: Stage and Group are consistently modeled as owned entities within the Tournament aggregate
3. **Player Independence**: Players are clarified as having independent identity and existence outside of Team context, referenced rather than owned
4. **Domain Processes**: Standing calculation and draw execution are modeled as domain processes rather than aggregates
5. **Clear Ownership Tree**: Added comprehensive aggregate ownership hierarchy showing relationships between aggregates and their components
6. **Removed Non-Domain Content**: Eliminated future extensibility and glossary sections to maintain focus on pure domain modeling

## 2. Domain Vision

FootballHub is a comprehensive football tournament management system that models the complete lifecycle of international football competitions, with a focus on the FIFA World Cup. The system must handle complex tournament structures, match simulations, team management, and competition rules while maintaining domain integrity and business invariants.

## 3. Core Domain Concepts

### 3.1 Tournament
The central concept representing a football competition (e.g., World Cup 2026).

### 3.2 Team
National teams participating in tournaments with their squads and statistics.

### 3.3 Match
Individual football matches with events, results, and statistics.

### 3.4 Simulation
Tournament simulations for scenario analysis and probability calculation.

### 3.5 Rules
Competition rules governing tournament structure, qualification, and progression.

## 4. Domain Boundaries

### 4.1 Competition Domain
**Purpose**: Manages the structure, lifecycle, and progression of football competitions.

**Key Responsibilities**:
- Tournament lifecycle management
- Competition format definition
- Stage progression and scheduling
- Results tracking and validation
- Draw procedures and fairness enforcement

**Bounded Context**: Isolated from team management and simulation concerns.

### 4.2 Team Domain
**Purpose**: Manages national teams, their compositions, and performance.

**Key Responsibilities**:
- Team registration and management
- Squad composition and player availability
- Team statistics and historical performance
- Player career tracking across tournaments

**Bounded Context**: Isolated from competition structure and simulation concerns.

### 4.3 Match Domain
**Purpose**: Manages individual football matches and their lifecycle.

**Key Responsibilities**:
- Match scheduling and venue allocation
- Match event tracking and validation
- Result calculation and validation
- Lineup management and player participation
- Match statistics generation

**Bounded Context**: Isolated from tournament structure and team management.

### 4.4 Simulation Domain
**Purpose**: Manages tournament simulations and scenario analysis.

**Key Responsibilities**:
- Simulation configuration and parameterization
- Simulation execution and result generation
- Probability calculation and scenario comparison
- Result analysis and visualization

**Bounded Context**: Isolated from actual tournament execution.

### 4.5 Rules Domain
**Purpose**: Manages competition rules and regulations.

**Key Responsibilities**:
- Ruleset definition and validation
- Qualification rules and criteria
- Tiebreaker rules and application
- Ranking formulas and calculation
- Rule enforcement and consistency checking

**Bounded Context**: Isolated from tournament execution and simulation.

## 5. Aggregate Roots and Boundaries

### 5.1 Tournament Aggregate
**Root**: Tournament
**Purpose**: Represents a complete football competition with all its stages and progression rules.

**Owned Entities**:
- Stage: Phases within the tournament (Group Stage, Round of 16, etc.)
- Group: Team groupings within group stages
- Schedule: Match scheduling and venue allocation

**Owned Value Objects**:
- CompetitionFormat: Structure of the tournament (groups, knockout stages)
- TournamentStatus: Current state of the tournament lifecycle
- TournamentStatistics: Overall tournament metrics

**Invariants**:
- Tournament format must be consistent with the number of teams
- Stage progression must follow defined rules
- Match scheduling must respect venue availability and constraints
- Tournament cannot be modified after completion
- Stage and Group entities are owned by and exist only within the context of a Tournament

**Lifecycle**:
- Created during planning phase
- Progresses through scheduled → in-progress → completed/cancelled
- Owns all competition structure data
- External systems reference by identity only

### 5.2 Match Aggregate
**Root**: Match
**Purpose**: Represents an individual football match with all its events and results.

**Owned Entities**:
- None (Match is the sole entity in this aggregate)

**Owned Value Objects**:
- MatchStatus: Current state of match lifecycle
- MatchStatistics: Statistical data about the match
- MatchEvents: Collection of events that occurred during the match
- Lineup: Team compositions for the match

**Invariants**:
- Match cannot have events before it starts
- Match results must be consistent with events
- Lineups must respect squad composition rules
- Match cannot be modified after completion

**Lifecycle**:
- Created during tournament scheduling
- Progresses through scheduled → in-progress → completed
- Owns all match-related data
- External systems reference by identity only

### 5.3 Team Aggregate
**Root**: Team
**Purpose**: Represents a national team with its performance data during a tournament.

**Owned Value Objects**:
- TeamStatistics: Performance metrics for the team
- PlayerStatistics: Performance metrics for individual players
- SquadComposition: Current squad for a tournament

**Invariants**:
- Squad size must respect tournament regulations
- Player positions must be valid
- Team cannot participate in multiple tournaments simultaneously
- Player statistics must be consistent with match results

**Lifecycle**:
- Created when registered for a tournament
- Active during tournament participation
- Retains historical data after tournament completion
- External systems reference by identity only

### 5.4 Simulation Aggregate
**Root**: Simulation
**Purpose**: Represents a simulation configuration and its execution results.

**Owned Entities**:
- SimulationRun: Individual execution instances of the simulation

**Owned Value Objects**:
- SimulationConfiguration: Parameters for the simulation
- SimulationResult: Outcomes of simulation runs
- SimulationStatus: Current state of the simulation
- ProbabilityDistribution: Statistical outcomes of simulations

**Invariants**:
- Simulation configuration cannot be modified after execution starts
- Results are immutable once simulation is complete
- Simulation must be based on valid tournament data
- Multiple runs must be consistent with configuration

**Lifecycle**:
- Created during configuration phase
- Progresses through configured → executing → completed
- Owns all simulation data and results
- External systems reference by identity only

### 5.5 Ruleset Aggregate
**Root**: Ruleset
**Purpose**: Represents a complete set of competition rules for a tournament.

**Owned Entities**:
- None (Ruleset is the sole entity in this aggregate)

**Owned Value Objects**:
- QualificationRule: Rules for team qualification
- TieBreaker: Rules for breaking ties in standings
- RankingFormula: Formula for calculating team rankings
- CompetitionFormat: Structure of the competition
- StageRules: Rules specific to tournament stages

**Invariants**:
- Rules must be internally consistent
- Rules cannot be modified once tournament starts
- Qualification rules must be compatible with competition format
- Tiebreakers must provide deterministic results

**Lifecycle**:
- Created during tournament planning
- Applied throughout tournament execution
- Immutable after tournament start
- External systems reference by identity only

## 6. Entities vs Value Objects

### 6.1 Entities (Identity-based)

**Tournament**: Unique competition instance with lifecycle
- Identity: `tournamentId`
- Lifecycle: Planning → Scheduled → In Progress → Completed
- Owns: Stages, Groups, Schedule

**Match**: Unique match instance with events and results
- Identity: `matchId`
- Lifecycle: Scheduled → In Progress → Completed
- Owns: MatchEvents, MatchStatistics

**Team**: Unique national team with performance data
- Identity: `teamId`
- Lifecycle: Active during tournament participation
- Owns: TeamStatistics, SquadComposition

**Player**: Unique football player with independent career
- Identity: `playerId`
- Lifecycle: Exists independently of tournaments and teams
- Referenced by: Team during tournament participation

**Stage**: Unique tournament phase with specific rules
- Identity: `stageId`
- Lifecycle: Upcoming → In Progress → Completed
- Owned by: Tournament

**Group**: Unique group of teams within a tournament
- Identity: `groupId`
- Lifecycle: Created during tournament setup
- Owned by: Tournament

**Simulation**: Unique simulation configuration
- Identity: `simulationId`
- Lifecycle: Configured → Executing → Completed
- Owns: SimulationRuns, SimulationResults

**SimulationRun**: Individual execution of a simulation
- Identity: `runId`
- Lifecycle: Created during simulation execution
- Owned by: Simulation

**Ruleset**: Unique set of competition rules
- Identity: `rulesetId`
- Lifecycle: Created during tournament planning
- Applied throughout tournament execution

### 6.2 Value Objects (Attribute-based)

**CompetitionFormat**: Describes tournament structure
- Attributes: groupStageFormat, knockoutStageFormat, numberOfTeams
- Immutable: Yes
- Owned by: Tournament

**TournamentStatus**: Current state of tournament lifecycle
- Attributes: status (planning, scheduled, in_progress, completed, cancelled)
- Immutable: No (changes with lifecycle)
- Owned by: Tournament

**MatchStatus**: Current state of match lifecycle
- Attributes: status (scheduled, in_progress, paused, completed, postponed, cancelled)
- Immutable: No (changes with lifecycle)
- Owned by: Match

**MatchStatistics**: Statistical data about a match
- Attributes: possession, shots, fouls, corners, cards, etc.
- Immutable: Yes (created when match completes)
- Owned by: Match

**PlayerStatistics**: Performance metrics for a player
- Attributes: goals, assists, minutesPlayed, cards, shots, etc.
- Immutable: Yes (for a specific match/tournament)
- Owned by: Player

**TeamStatistics**: Performance metrics for a team
- Attributes: matchesPlayed, wins, draws, losses, goalsFor, goalsAgainst, etc.
- Immutable: Yes (for a specific tournament)
- Owned by: Team

**MatchEvent**: Event that occurred during a match
- Attributes: type, minute, player, assistPlayer, replacedPlayer, cardType
- Immutable: Yes
- Owned by: Match

**Venue**: Location where matches are played
- Attributes: name, city, country, capacity, timezone
- Immutable: Yes
- Referenced by: Match

**Lineup**: Team composition for a specific match
- Attributes: players, formation, captain, substitutes
- Immutable: Yes (for a specific match)
- Owned by: Match

**QualificationRule**: Rules for team qualification
- Attributes: criteria, thresholds, conditions
- Immutable: Yes
- Owned by: Ruleset

**TieBreaker**: Rules for breaking ties in standings
- Attributes: criteriaOrder, comparisonRules
- Immutable: Yes
- Owned by: Ruleset

**RankingFormula**: Formula for calculating team rankings
- Attributes: pointsSystem, tiebreakerApplication
- Immutable: Yes
- Owned by: Ruleset

**SimulationConfiguration**: Parameters for running a simulation
- Attributes: simulationType, fidelityLevel, numberOfRuns, parameters
- Immutable: Yes (after simulation starts)
- Owned by: Simulation

**SimulationResult**: Outcomes of a simulation run
- Attributes: outcomes, probabilities, statistics
- Immutable: Yes
- Owned by: SimulationRun

**StandingEntry**: Individual team ranking in a standings table
- Attributes: team, position, points, goalsFor, goalsAgainst, etc.
- Immutable: Yes (for a specific update)
- Owned by: StandingCalculation (Domain Process)

**GroupAllocation**: Team assignments to groups
- Attributes: group, teams, seeding
- Immutable: Yes
- Owned by: DrawExecution (Domain Process)

**Bracket**: Knockout tournament structure
- Attributes: rounds, matchups, progressionRules
- Immutable: Yes
- Owned by: DrawExecution (Domain Process)

**Seeding**: Team seeding information
- Attributes: team, seedPosition, pot
- Immutable: Yes
- Owned by: Tournament (as part of draw preparation)

**DrawResult**: Outcome of the draw procedure
- Attributes: groupAllocations, bracketStructure, timestamp
- Immutable: Yes
- Owned by: Tournament (as result of DrawExecution process)

## 7. Aggregate Relationships

### 7.1 Tournament Aggregate Relationships
```
Tournament 1 → * Stage
Tournament 1 → * Group
Tournament 1 → * Match (via Schedule)
Tournament 1 → * Team (participants)
Tournament 1 → 1 Schedule
Tournament 1 → 1 Ruleset
```

### 7.2 Match Aggregate Relationships
```
Match 1 → 1 Tournament
Match 1 → 1 Stage
Match 1 → 1 HomeTeam (Team)
Match 1 → 1 AwayTeam (Team)
Match 1 → 1 Venue
Match 1 → * MatchEvent
Match 1 → 1 MatchStatistics
```

### 7.3 Team Aggregate Relationships
```
Team 1 → * Match (as participant)
Team 1 → 1 TeamStatistics
Team 1 → 1 SquadComposition (for a specific tournament)
```

## 8. Aggregate Ownership and Lifecycle

### 8.1 Tournament Aggregate
**Ownership**:
- Owns all competition structure data
- Owns Stages, Groups, and Schedule
- References Teams by identity
- References Ruleset by identity
- Owns DrawResult value objects (results of draw execution)

**Lifecycle**:
1. **Creation**: During tournament planning phase
2. **Configuration**: Format definition, team registration, scheduling
3. **Draw Preparation**: Seeding and constraints defined
4. **Draw Execution**: Group allocation and bracket generation (via DrawExecution process)
5. **Execution**: Progresses through stages as matches are played
6. **Completion**: Final results and statistics generation
7. **Archival**: Historical data preservation

**Invariants**:
- Tournament format must be consistent with the number of teams
- Stage progression must follow defined rules
- Match scheduling must respect venue constraints
- Tournament cannot be modified after completion
- Stage and Group entities are owned by and exist only within the context of a Tournament

### 8.2 Match Aggregate
**Ownership**:
- Owns all match-related data
- Owns MatchEvents and MatchStatistics
- Owns Lineups for both teams
- References Teams and Venue by identity

**Lifecycle**:
1. **Scheduling**: Created during tournament scheduling
2. **Preparation**: Lineups submitted, venue confirmed
3. **Execution**: Match played, events recorded
4. **Completion**: Results finalized, statistics generated
5. **Archival**: Data preserved for historical analysis

**Invariants**:
- Match cannot have events before it starts
- Match results must be consistent with events
- Lineups must respect squad composition rules
- Match cannot be modified after completion

### 8.3 Team Aggregate
**Ownership**:
- Owns performance data for tournament duration
- Owns TeamStatistics and PlayerStatistics
- References Players by identity
- References Matches by identity

**Lifecycle**:
1. **Registration**: Team registered for tournament
2. **Squad Submission**: Players selected for tournament
3. **Participation**: Team plays matches
4. **Completion**: Tournament results finalized
5. **Historical**: Data preserved for future reference

**Invariants**:
- Squad size must respect tournament regulations
- Player positions must be valid
- Team cannot participate in multiple tournaments simultaneously
- Player statistics must be consistent with match results
- Players maintain their independent identity regardless of team participation

### 8.4 Simulation Aggregate
**Ownership**:
- Owns simulation configuration and results
- Owns SimulationRuns and their results
- References Tournament and Ruleset by identity

**Lifecycle**:
1. **Configuration**: Parameters defined
2. **Execution**: Simulation runs performed
3. **Analysis**: Results analyzed and visualized
4. **Completion**: Final results generated
5. **Archival**: Data preserved for reference

**Invariants**:
- Simulation configuration cannot be modified after execution starts
- Results are immutable once simulation is complete
- Simulation must be based on valid tournament data
- Multiple runs must be consistent with configuration

### 8.5 Ruleset Aggregate
**Ownership**:
- Owns all rule definitions
- Owns QualificationRules, TieBreakers, RankingFormulas
- References Tournament by identity

**Lifecycle**:
1. **Definition**: Rules created during tournament planning
2. **Validation**: Rules checked for consistency
3. **Application**: Rules applied throughout tournament
4. **Immutability**: Rules locked after tournament start
5. **Archival**: Rules preserved for historical reference

**Invariants**:
- Rules must be internally consistent
- Rules cannot be modified once tournament starts
- Qualification rules must be compatible with competition format
- Tiebreakers must provide deterministic results

## 9. Domain Invariants

### 9.1 Tournament Invariants
- A tournament must have a valid competition format that matches the number of participating teams
- Tournament stages must progress in a defined order (e.g., Group Stage → Round of 16 → Quarterfinals, etc.)
- Match scheduling must respect venue availability and avoid conflicts
- Tournament status must follow a valid lifecycle progression
- Tournament cannot be modified after it has been completed or cancelled
- Stage and Group entities are owned by and exist only within the context of a Tournament
- Draw results are immutable after execution and owned by the Tournament

### 9.2 Match Invariants
- A match must have exactly two participating teams (home and away)
- Match events cannot occur before the match starts or after it ends
- Match results must be consistent with the recorded events
- Lineups must respect squad composition rules and player eligibility
- Match status must follow a valid lifecycle progression
- MatchEvent value objects are immutable and owned by the Match

### 9.3 Team Invariants
- A team must have a valid squad size that complies with tournament regulations
- Players in a team's squad must be eligible to represent that national team
- A team cannot participate in multiple tournaments simultaneously
- Team statistics must be consistent with the results of matches they've played
- Player positions must be valid football positions
- Players maintain their independent identity regardless of team participation

### 9.4 Simulation Invariants
- Simulation configuration must be valid before execution can start
- Simulation results must be immutable once the simulation is complete
- Multiple simulation runs must be consistent with the defined configuration
- Simulation must be based on valid tournament data and rules

### 9.5 Ruleset Invariants
- Rules must be internally consistent and non-contradictory
- Qualification rules must be compatible with the competition format
- Tiebreaker rules must provide deterministic results for any possible tie scenario
- Rules cannot be modified after the tournament has started

## 10. Domain Services and Processes

### 10.1 TournamentSchedulingService
**Purpose**: Manages the scheduling of matches within a tournament.

**Responsibilities**:
- Generate match schedules respecting venue availability
- Handle scheduling conflicts and constraints
- Manage rescheduling of postponed matches
- Validate schedule against tournament rules

### 10.2 StandingCalculation (Domain Process)
**Purpose**: Calculates and updates team standings based on match results.

**Responsibilities**:
- Calculate points based on match results
- Apply tiebreaker rules when teams are tied
- Determine qualification status
- Generate StandingEntry value objects for ranking tables
- Validate standings against tournament rules

**Modeling Approach**:
- Standing calculation is a domain process that produces read models
- Results are represented as StandingEntry value objects
- No separate StandingTable aggregate - standings are derived from match results
- Updated after each match completion through domain events

### 10.3 DrawExecution (Domain Process)
**Purpose**: Executes tournament draw procedures and generates draw results.

**Responsibilities**:
- Perform group allocation respecting seeding and constraints
- Generate knockout brackets
- Validate draw results for fairness and balance
- Handle manual overrides for special cases
- Produce DrawResult, GroupAllocation, and Bracket value objects

**Modeling Approach**:
- Draw execution is a domain process, not an aggregate
- Results are represented as value objects (DrawResult, GroupAllocation, Bracket)
- Draw results are immutable after execution
- Results are owned by the Tournament aggregate

### 10.4 SimulationExecutionService
**Purpose**: Executes tournament simulations.

**Responsibilities**:
- Run simulations based on configuration
- Generate probabilistic outcomes
- Calculate confidence intervals
- Validate simulation results

### 10.5 RuleValidationService
**Purpose**: Validates tournament rules and their application.

**Responsibilities**:
- Validate ruleset consistency
- Check rule compatibility with competition format
- Validate tiebreaker determinism
- Ensure rule enforcement throughout tournament

## 11. Domain Events

### 11.1 Tournament Events
- `TournamentCreated`: Triggered when a new tournament is created
- `TournamentStarted`: Triggered when the tournament begins
- `TournamentCompleted`: Triggered when the tournament ends
- `StageStarted`: Triggered when a new stage begins
- `StageCompleted`: Triggered when a stage ends
- `MatchScheduled`: Triggered when a match is scheduled
- `DrawExecuted`: Triggered when a tournament draw is performed

### 11.2 Match Events
- `MatchStarted`: Triggered when a match begins
- `MatchPaused`: Triggered when a match is paused
- `MatchResumed`: Triggered when a paused match resumes
- `MatchCompleted`: Triggered when a match ends
- `GoalScored`: Triggered when a goal is scored
- `CardIssued`: Triggered when a card is shown to a player
- `SubstitutionMade`: Triggered when a substitution occurs
- `PenaltyAwarded`: Triggered when a penalty is awarded

### 11.3 Team Events
- `TeamRegistered`: Triggered when a team is registered for a tournament
- `SquadUpdated`: Triggered when a team's squad is updated
- `PlayerInjured`: Triggered when a player is injured
- `PlayerRecovered`: Triggered when a player recovers from injury
- `CoachChanged`: Triggered when a team's coach changes

### 11.4 Standing Events
- `StandingsUpdated`: Triggered when standings are recalculated based on match results
- `TeamQualified`: Triggered when a team qualifies for the next stage
- `TeamEliminated`: Triggered when a team is eliminated from the tournament

### 11.5 Simulation Events
- `SimulationConfigured`: Triggered when a simulation is configured
- `SimulationStarted`: Triggered when a simulation begins execution
- `SimulationCompleted`: Triggered when a simulation finishes
- `SimulationRunCompleted`: Triggered when an individual run completes

## 12. Bounded Context Communication

Bounded contexts communicate through well-defined interfaces and domain events:

1. **Tournament ↔ Team**: Tournament references Teams by identity; Teams receive tournament participation events
2. **Tournament ↔ Match**: Tournament schedules Matches; Matches report results back to Tournament
3. **Tournament ↔ Ruleset**: Tournament references Ruleset by identity; Ruleset validates tournament structure
4. **Tournament ↔ Simulation**: Simulation references Tournament by identity; Tournament provides data for simulations
5. **Match ↔ Team**: Match references Teams by identity; Teams provide lineup information to Matches
6. **StandingCalculation ↔ Match**: Standing calculation listens to MatchCompleted events; Match results trigger standing recalculations
7. **DrawExecution ↔ Team**: Draw execution references Teams by identity; Teams provide seeding information for draws

All cross-context communication follows these principles:
- **Loose Coupling**: Contexts reference each other by identity only
- **Eventual Consistency**: Updates propagate through domain events
- **Clear Ownership**: Each context owns its data and business logic
- **Explicit Boundaries**: Communication happens through well-defined interfaces

## 13. Aggregate Ownership Tree

The following hierarchy illustrates the ownership relationships between aggregates and their components:

```
Tournament
 ├── Stage (owned entity)
 │     ├── Group (owned entity)
 │     │      └── Match (referenced by identity)
 │     └── Knockout Stage
 │            └── Match (referenced by identity)
 ├── Ruleset (referenced by identity)
 └── DrawResult (value object, result of DrawExecution process)
       ├── GroupAllocation (value object)
       └── Bracket (value object)

Match
 ├── MatchEvent (value object)
 ├── MatchStatistics (value object)
 └── Lineup (value object)

Team
 ├── Player (referenced by identity)
 ├── TeamStatistics (value object)
 └── SquadComposition (value object)

Simulation
 ├── SimulationRun (owned entity)
 └── SimulationResult (value object)

Ruleset
 ├── QualificationRule (value object)
 ├── TieBreaker (value object)
 └── RankingFormula (value object)
```
