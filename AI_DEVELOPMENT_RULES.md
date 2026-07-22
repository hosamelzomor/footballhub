# FootballHub AI Development Rulebook

> Production-grade development standards for the FootballHub project.
> Ensures consistency, maintainability, and football-specific business logic compliance.

---

## 1. Project Architecture

### 1.1 Layered Architecture
- **Presentation Layer**: Next.js pages, components, and API routes
- **Service Layer**: Business logic and domain-specific operations
- **Repository Layer**: Database access and persistence
- **Integration Layer**: External API providers and data sync
- **Core Layer**: Shared utilities, types, and base classes

**Why**: Clear separation of concerns enables maintainability, testability, and scalability. Each layer has a single responsibility and can evolve independently.

### 1.2 Module Structure
```
services/{domain}/
├── {domain}.repository.ts    # Database operations
├── {domain}.service.ts       # Business logic
├── {domain}.types.ts         # Domain-specific types
├── {domain}.validation.ts    # Zod validation schemas
└── index.ts                  # Module exports
```

**Why**: Consistent module structure improves discoverability and reduces cognitive load when navigating the codebase.

### 1.3 Dependency Flow
- **Strict unidirectional flow**: Presentation → Service → Repository → Database
- **No circular dependencies**: Services cannot import from higher layers
- **Dependency injection**: Services receive repositories via constructor

**Why**: Unidirectional flow prevents tight coupling and makes the system more predictable and easier to test.

---

## 2. Repository Responsibilities

### 2.1 Core Principles
- **Single Responsibility**: One repository per domain model
- **Database Agnostic**: Should not expose Prisma-specific details
- **Type Safety**: Full TypeScript support for all operations
- **Atomic Operations**: Use Prisma transactions for related operations

**Why**: Repositories abstract database operations, allowing the rest of the application to remain database-agnostic.

### 2.2 Required Methods
```typescript
interface IBaseRepository<T, CreateInput, UpdateInput> {
  findAll(options?: FindAllOptions): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: CreateInput): Promise<T>;
  update(id: string, data: UpdateInput): Promise<T>;
  delete(id: string): Promise<T>;
}
```

**Why**: Standardized CRUD operations ensure consistency across all repositories.

### 2.3 Prisma Usage Rules
- **No raw SQL**: Always use Prisma's type-safe query builder
- **Selective Field Selection**: Use `select` to fetch only needed fields
- **Relation Handling**: Use `include` for eager loading when appropriate
- **Transaction Management**: Use `prisma.$transaction` for atomic operations
- **Error Handling**: Catch and properly handle Prisma-specific errors

**Why**: Prisma's type-safe query builder prevents SQL injection and ensures type safety. Selective field selection improves performance.

### 2.4 Football-Specific Rules
- **Immutable Canonical Data**: Real match results cannot be modified
- **Simulation Isolation**: User simulations must not affect canonical data
- **Tournament Scoping**: All queries must scope to a specific tournament/season
- **Historical Data**: Support for querying past tournaments and seasons

**Why**: FootballHub's core principle is the separation of canonical (real) data from user simulations.

---

## 3. Service Responsibilities

### 3.1 Core Principles
- **Business Logic**: Contains all domain-specific rules and workflows
- **Validation**: Validates input data before repository operations
- **Error Handling**: Throws domain-specific errors
- **Transaction Management**: Coordinates atomic operations across repositories
- **Caching**: Implements caching strategies for performance

**Why**: Services encapsulate business logic, keeping repositories focused on data access and controllers focused on request/response handling.

### 3.2 Required Structure
```typescript
class DomainService {
  constructor(private repository: IDomainRepository) {}

  // Business methods
  async performOperation(input: DomainInput): Promise<DomainResult> {
    // 1. Validate input
    // 2. Apply business rules
    // 3. Coordinate with repositories
    // 4. Return result
  }
}
```

**Why**: Standardized service structure ensures consistency and makes the codebase more maintainable.

### 3.3 Football-Specific Rules
- **Tournament Rules**: All operations must respect tournament-specific rules
- **Match Status**: Business logic must consider match status (scheduled, live, finished)
- **Simulation Mode**: Services must support both real and simulation modes
- **User Context**: Operations must respect user permissions and simulation context

**Why**: FootballHub supports multiple tournament formats with different rules, and must maintain data integrity between real and simulated data.

---

## 4. Prisma Usage

### 4.1 Schema Design
- **Model Naming**: Singular, PascalCase (e.g., `Team`, `Match`, `Player`)
- **Field Naming**: camelCase (e.g., `homeTeamId`, `kickoffTime`)
- **Relation Naming**: Explicit relation names (e.g., `@relation("HomeTeam")`)
- **Indexing**: Add indexes for all foreign keys and frequently queried fields
- **Enums**: Use Prisma enums for fixed sets of values (e.g., `MatchStatus`, `StageType`)

**Why**: Consistent schema design improves readability and maintainability.

### 4.2 Query Best Practices
- **Selective Field Selection**: Always specify fields to return
- **Pagination**: Implement pagination for all list queries
- **Filtering**: Support complex filtering with Prisma's `where` clause
- **Sorting**: Support multiple sort options
- **Transactions**: Use transactions for operations that must be atomic

**Why**: Selective field selection and pagination improve performance and reduce database load.

### 4.3 Football-Specific Constraints
- **Canonical Data Protection**: Real match results must be immutable
- **Simulation Overrides**: User overrides must be stored separately from canonical data
- **Tournament Scoping**: All queries must include tournament/season scoping
- **Historical Queries**: Support querying past tournaments and seasons

**Why**: FootballHub's core architecture requires strict separation between real and simulated data.

---

## 5. TypeScript Strict Rules

### 5.1 Configuration
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

**Why**: Strict TypeScript configuration catches potential bugs at compile time and improves code quality.

### 5.2 Type Safety Rules
- **No `any`**: Never use `any` type; use `unknown` for dynamic data
- **Explicit Return Types**: Always specify return types for public methods
- **Type Imports**: Use `import type` for type-only imports
- **Discriminated Unions**: Use discriminated unions for state machines
- **Branded Types**: Use branded types for domain-specific identifiers

**Why**: Explicit types improve code maintainability and catch errors early.

### 5.3 Football-Specific Types
```typescript
type TeamId = string & { __brand: "TeamId" };
type MatchId = string & { __brand: "MatchId" };
type SimulationId = string & { __brand: "SimulationId" };

type MatchStatus = "SCHEDULED" | "LIVE" | "FINISHED" | "POSTPONED" | "CANCELLED";
type StageType = "GROUP" | "ROUND_OF_32" | "ROUND_OF_16" | "QUARTER_FINAL" | "SEMI_FINAL" | "THIRD_PLACE" | "FINAL";
```

**Why**: Branded types and discriminated unions provide compile-time safety for domain-specific concepts.

---

## 6. Zod Validation

### 6.1 Core Principles
- **Schema Definition**: Define Zod schemas for all input data
- **Validation Layer**: Validate all input at the API boundary
- **Type Inference**: Use `z.infer<typeof schema>` for TypeScript types
- **Custom Validators**: Create domain-specific validators
- **Error Messages**: Provide clear, user-friendly error messages

**Why**: Zod validation ensures data integrity and provides clear error messages to API consumers.

### 6.2 Football-Specific Validators
```typescript
const teamSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  country: z.string().min(1).max(100).optional(),
  foundedYear: z.number().int().min(1800).max(2100).optional(),
});

const matchResultSchema = z.object({
  homeScore: z.number().int().min(0).max(50),
  awayScore: z.number().int().min(0).max(50),
  status: z.enum(["SCHEDULED", "LIVE", "FINISHED"]),
}).refine(data => data.status !== "FINISHED" || (data.homeScore !== undefined && data.awayScore !== undefined), {
  message: "Finished matches must have scores",
});
```

**Why**: Football-specific validators ensure data integrity for domain concepts like match results and team data.

---

## 7. Error Handling

### 7.1 Error Hierarchy
```typescript
class AppError extends Error {
  constructor(
    public message: string,
    public code: string,
    public statusCode: number,
    public details?: unknown
  ) {
    super(message);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, "NOT_FOUND", 404);
  }
}

class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: unknown) {
    super(message, "VALIDATION_ERROR", 400, details);
  }
}

class FootballError extends AppError {
  constructor(message: string, code: string, details?: unknown) {
    super(message, code, 400, details);
  }
}
```

**Why**: Standardized error hierarchy enables consistent error handling across the application.

### 7.2 Football-Specific Errors
```typescript
class MatchAlreadyFinishedError extends FootballError {
  constructor() {
    super("Cannot modify finished match", "MATCH_ALREADY_FINISHED");
  }
}

class SimulationNotAllowedError extends FootballError {
  constructor() {
    super("Simulation not allowed for this match", "SIMULATION_NOT_ALLOWED");
  }
}

class TournamentRulesViolationError extends FootballError {
  constructor(message: string) {
    super(message, "TOURNAMENT_RULES_VIOLATION");
  }
}
```

**Why**: Football-specific errors provide clear feedback about domain-specific constraints.

### 7.3 Error Handling Rules
- **Catch Early**: Validate input and fail fast
- **Throw Specific Errors**: Use the most specific error class available
- **Log Appropriately**: Log errors with sufficient context
- **Handle Prisma Errors**: Convert Prisma errors to domain-specific errors
- **API Response Format**: Consistent error response format

**Why**: Consistent error handling improves debugging and provides a better user experience.

---

## 8. Performance

### 8.1 Database Performance
- **Indexing**: Add indexes for all foreign keys and frequently queried fields
- **Pagination**: Implement pagination for all list queries
- **Selective Field Selection**: Only fetch needed fields
- **Batch Operations**: Use batch operations for bulk data
- **Caching**: Implement caching for frequently accessed data

**Why**: Database performance is critical for a real-time football platform with potentially thousands of concurrent users.

### 8.2 Football-Specific Optimizations
- **Standings Calculation**: Cache standings and recalculate incrementally
- **Bracket Generation**: Cache knockout brackets and update incrementally
- **Simulation Performance**: Optimize simulation engine for fast recalculation
- **Live Updates**: Implement efficient real-time update mechanisms

**Why**: FootballHub's simulation engine must handle complex tournament calculations efficiently.

### 8.3 Monitoring
- **Query Performance**: Monitor and optimize slow queries
- **Cache Hit Ratio**: Monitor cache effectiveness
- **Simulation Latency**: Track simulation recalculation time
- **API Response Times**: Monitor API performance

**Why**: Performance monitoring enables proactive optimization and ensures a smooth user experience.

---

## 9. Naming Conventions

### 9.1 General Rules
- **PascalCase**: Classes, interfaces, types, enums
- **camelCase**: Variables, functions, methods, parameters
- **UPPER_CASE**: Constants, environment variables
- **kebab-case**: File names, Git branches
- **snake_case**: Database tables and columns (handled by Prisma)

**Why**: Consistent naming conventions improve code readability and maintainability.

### 9.2 Football-Specific Naming
- **Team**: `Team`, `teamId`, `teamRepository`
- **Match**: `Match`, `matchId`, `matchService`
- **Tournament**: `Tournament`, `tournamentId`, `tournamentService`
- **Simulation**: `Simulation`, `simulationId`, `simulationEngine`
- **Standings**: `Standing`, `standingsService`, `calculateStandings`
- **Bracket**: `Bracket`, `bracketGenerator`, `generateKnockoutBracket`

**Why**: Domain-specific naming improves code clarity and reduces ambiguity.

---

## 10. Clean Code

### 10.1 Core Principles
- **Single Responsibility**: Each function/class does one thing
- **Small Functions**: Functions should be < 20 lines
- **Pure Functions**: Where possible, use pure functions
- **Immutability**: Prefer immutable data structures
- **Readability**: Code should read like prose

**Why**: Clean code is easier to maintain, test, and debug.

### 10.2 Football-Specific Rules
- **Domain Language**: Use football terminology in code
- **Tournament Rules**: Clearly document tournament-specific logic
- **Simulation Logic**: Separate simulation logic from canonical data logic
- **Match Status**: Clearly handle all match status transitions

**Why**: Football-specific clean code principles ensure the codebase accurately reflects the domain.

### 10.3 Documentation
- **JSDoc**: Document all public methods and classes
- **Examples**: Include usage examples in documentation
- **Football Context**: Document football-specific business rules
- **Edge Cases**: Document edge cases and error conditions

**Why**: Comprehensive documentation improves maintainability and onboarding.

---

## 11. SOLID Principles

### 11.1 Single Responsibility
- **Repositories**: Only database operations
- **Services**: Only business logic
- **Controllers**: Only request/response handling

**Why**: Single responsibility makes code easier to understand, test, and maintain.

### 11.2 Open/Closed
- **Extensible Services**: Services should be open for extension (e.g., different tournament rules)
- **Plugin Architecture**: Support for different data providers
- **Configurable Rules**: Tournament rules should be configurable

**Why**: Open/closed principle enables the system to evolve without modifying existing code.

### 11.3 Liskov Substitution
- **Repository Interfaces**: All repositories implement the same interface
- **Service Interfaces**: Services can be substituted with mocks for testing
- **Provider Interfaces**: Data providers implement the same interface

**Why**: Liskov substitution enables polymorphism and makes the system more flexible.

### 11.4 Interface Segregation
- **Small Interfaces**: Interfaces should be small and focused
- **Client-Specific Interfaces**: Different clients get different interfaces
- **Football-Specific Interfaces**: Separate interfaces for different football concepts

**Why**: Interface segregation prevents clients from depending on methods they don't use.

### 11.5 Dependency Inversion
- **Dependency Injection**: Services receive dependencies via constructor
- **Interface Dependencies**: Depend on interfaces, not concrete implementations
- **Inversion of Control**: Use IoC containers for dependency management

**Why**: Dependency inversion makes the system more testable and flexible.

---

## 12. Git Commit Conventions

### 12.1 Commit Message Format
```
<type>(<scope>): <subject>

<body>
```

**Why**: Standardized commit messages improve readability and enable automated changelog generation.

### 12.2 Commit Types
- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, etc.)
- **refactor**: Code refactoring
- **perf**: Performance improvements
- **test**: Test-related changes
- **chore**: Build process, tooling changes
- **football**: Football-specific business logic changes

**Why**: Commit types help categorize changes and understand the impact of each commit.

### 12.3 Football-Specific Examples
```
feat(knockout): implement round of 16 generation
fix(simulation): prevent simulation of finished matches
football(rules): implement FIFA World Cup 2026 tiebreakers
docs(tournament): add World Cup 2026 format documentation
```

**Why**: Football-specific commit types highlight domain-specific changes.

### 12.4 Branch Naming
- **Feature Branches**: `feat/{short-description}`
- **Bug Fix Branches**: `fix/{short-description}`
- **Football Branches**: `football/{short-description}`
- **Release Branches**: `release/{version}`
- **Hotfix Branches**: `hotfix/{short-description}`

**Why**: Standardized branch naming improves collaboration and CI/CD workflows.

---

## 13. Testing Workflow

### 13.1 Test Types
- **Unit Tests**: Test individual functions and methods
- **Integration Tests**: Test interactions between components
- **E2E Tests**: Test complete user flows
- **Football Tests**: Test football-specific business rules

**Why**: Comprehensive testing ensures code quality and prevents regressions.

### 13.2 Testing Principles
- **Test Pyramid**: More unit tests than integration tests, more integration tests than E2E tests
- **Fast Feedback**: Tests should run quickly for developer productivity
- **Deterministic**: Tests should be deterministic and not depend on external state
- **Football Scenarios**: Test real football scenarios and edge cases

**Why**: A balanced test pyramid provides good coverage while maintaining fast feedback.

### 13.3 Football-Specific Testing
- **Tournament Rules**: Test different tournament formats and rules
- **Simulation Engine**: Test simulation scenarios and edge cases
- **Standings Calculation**: Test standings calculation with various results
- **Bracket Generation**: Test knockout bracket generation
- **Match Status**: Test match status transitions

**Why**: Football-specific tests ensure the system correctly implements domain rules.

### 13.4 Test Structure
```typescript
describe("KnockoutService", () => {
  describe("generateRoundOf32", () => {
    it("should generate correct round of 32 matches for World Cup 2026", () => {
      // Setup
      // Execute
      // Assert
    });

    it("should throw error when not enough teams qualified", () => {
      // Setup
      // Execute & Assert
    });
  });
});
```

**Why**: Consistent test structure improves readability and maintainability.

---

## 14. AI Coding Behaviour

### 14.1 Core Principles
- **Domain Understanding**: Deep understanding of football concepts and tournament rules
- **Code Quality**: High-quality, production-ready code
- **FootballHub Architecture**: Strict adherence to FootballHub's architecture
- **Type Safety**: Full TypeScript type safety
- **Error Handling**: Comprehensive error handling
- **Testing**: Write tests for all new functionality

**Why**: AI-generated code must meet the same quality standards as human-written code.

### 14.2 Football-Specific Rules
- **Tournament Rules**: Always consider tournament-specific rules and constraints
- **Match Status**: Always check match status before operations
- **Simulation Context**: Always consider whether operations are in real or simulation mode
- **Canonical Data**: Never modify canonical (real) match results
- **User Context**: Always respect user permissions and simulation context

**Why**: Football-specific rules ensure the AI generates code that respects the domain constraints.

### 14.3 Code Generation Rules
- **Small Changes**: Make small, focused changes
- **Incremental Development**: Build functionality incrementally
- **Documentation**: Include comprehensive documentation
- **Testing**: Include tests for all new functionality
- **Validation**: Include input validation
- **Error Handling**: Include comprehensive error handling

**Why**: Incremental development with small changes reduces risk and makes code review easier.

### 14.4 Review Process
- **Self-Review**: AI should review its own code before submission
- **Architecture Compliance**: Verify compliance with FootballHub architecture
- **Football Rules**: Verify compliance with football-specific business rules
- **Type Safety**: Verify TypeScript type safety
- **Error Handling**: Verify comprehensive error handling
- **Testing**: Verify test coverage

**Why**: Self-review ensures the AI generates high-quality code that meets project standards.

---

## 15. Football-Specific Business Rules

### 15.1 Core Principles
- **Canonical Data**: Real match results are immutable
- **Simulation Isolation**: User simulations do not affect canonical data
- **Tournament Rules**: Different tournaments have different rules
- **Match Status**: Operations depend on match status
- **User Context**: Operations respect user permissions and simulation context

**Why**: These principles are fundamental to FootballHub's architecture and user experience.

### 15.2 World Cup 2026 Rules
- **Format**: 48 teams, 12 groups of 4, top 2 + best 4 third-place teams advance
- **Knockout**: Round of 32, Round of 16, Quarterfinals, Semifinals, Final
- **Tiebreakers**: Points → Goal difference → Goals scored → Head-to-head → Fair play → Drawing of lots
- **Third Place Ranking**: Best 4 third-place teams advance based on points → goal difference → goals scored
- **Match Rules**: 90 minutes + stoppage time, extra time and penalties in knockout stage

**Why**: World Cup 2026 is the first tournament FootballHub will support, and its rules must be correctly implemented.

### 15.3 Match Status Rules
| Status      | Editable in Simulation | Editable in Real Mode | Notes                          |
|-------------|-------------------------|-----------------------|--------------------------------|
| SCHEDULED   | Yes                     | No                    | Can be simulated               |
| LIVE        | Yes                     | No                    | Can be simulated               |
| FINISHED    | No                      | No                    | Canonical result is final      |
| POSTPONED   | Yes                     | No                    | Can be rescheduled             |
| CANCELLED   | No                      | No                    | Final status                   |

**Why**: Match status determines what operations are allowed, especially in simulation mode.

### 15.4 Simulation Rules
- **User Ownership**: Each simulation belongs to one user
- **Non-Destructive**: Simulations do not modify canonical data
- **Projection Caching**: Simulation results are cached for performance
- **Incremental Recalculation**: Changes trigger incremental recalculation
- **Match Overrides**: Users can override future/live match results

**Why**: Simulation rules ensure users can explore "what if" scenarios without affecting real data.

---

## 16. World Cup Simulator Constraints

### 16.1 Simulation Engine
- **Pure TypeScript**: Simulation engine must be pure TypeScript with no external dependencies
- **Deterministic**: Same input must always produce same output
- **Incremental**: Must support incremental recalculation
- **Performance**: Must handle 50+ concurrent simulations efficiently
- **Ruleset Support**: Must support different tournament rulesets

**Why**: The simulation engine is the core of FootballHub's value proposition.

### 16.2 World Cup 2026 Constraints
- **48 Teams**: Must handle 48 teams in 12 groups
- **Round of 32**: Must generate correct Round of 32 pairings
- **Third Place Logic**: Must correctly rank and select best third-place teams
- **Tiebreakers**: Must implement FIFA's official tiebreaker rules
- **Knockout Propagation**: Must correctly propagate winners through knockout stages

**Why**: World Cup 2026 is the first tournament, and its constraints must be correctly implemented.

### 16.3 Performance Constraints
- **Recalculation Time**: Single match override must recalculate in < 100ms
- **Full Simulation**: Full tournament simulation must complete in < 500ms
- **Concurrency**: Must support 1000+ concurrent simulations
- **Memory Usage**: Must keep memory usage reasonable for large simulations

**Why**: Performance constraints ensure a smooth user experience.

### 16.4 Data Constraints
- **Canonical Data**: Real match results must be immutable
- **Simulation Data**: User overrides must be stored separately
- **Projection Data**: Simulation results must be cached
- **Historical Data**: Must support querying past simulations

**Why**: Data constraints ensure data integrity and enable historical analysis.

---

## Why Each Section is Important

### 1. Project Architecture
Establishes the foundation for a maintainable, scalable codebase. Clear architecture prevents technical debt and enables team collaboration.

### 2. Repository Responsibilities
Defines the data access layer, ensuring consistent database operations and separation from business logic.

### 3. Service Responsibilities
Establishes the business logic layer, encapsulating domain rules and workflows for maintainability and testability.

### 4. Prisma Usage
Ensures consistent, type-safe database operations that leverage Prisma's full capabilities while maintaining performance.

### 5. TypeScript Strict Rules
Enforces type safety to catch errors at compile time, improving code quality and maintainability.

### 6. Zod Validation
Ensures data integrity by validating all input at the API boundary, providing clear error messages to users.

### 7. Error Handling
Establishes consistent error handling that improves debugging, user experience, and system reliability.

### 8. Performance
Defines performance standards to ensure the application can handle real-time football data and simulations efficiently.

### 9. Naming Conventions
Improves code readability and maintainability through consistent naming that reflects the domain.

### 10. Clean Code
Establishes coding standards that make the codebase easier to understand, maintain, and extend.

### 11. SOLID Principles
Provides object-oriented design principles that make the codebase more flexible, maintainable, and testable.

### 12. Git Commit Conventions
Standardizes version control practices to improve collaboration, changelog generation, and release management.

### 13. Testing Workflow
Ensures code quality through comprehensive testing that prevents regressions and validates business rules.

### 14. AI Coding Behaviour
Defines standards for AI-generated code to ensure it meets the same quality standards as human-written code.

### 15. Football-Specific Business Rules
Establishes the domain-specific constraints that make FootballHub unique and valuable to users.

### 16. World Cup Simulator Constraints
Defines the technical and performance requirements for the core simulation engine that powers FootballHub's value proposition.