# Engineering & Architecture Conventions

## 1. Overview
This document defines the official engineering, architectural, and security conventions for the Axon Sales Analytics Platform. All contributors must adhere to these standards to maintain code quality, maintainability, and DevSecOps compliance across the entire repository.

---

## 2. General Clean Code Standards

### 2.1 Self-Documenting Code
- Code must express intent clearly through deliberate naming of functions, variables, and types.
- Avoid noisy, redundant, or decorative inline comments (such as sequential numbering comments like `// 1. ...`, delimiter banners like `// === ...`, or comments that simply restate what the code does).
- Comments are only acceptable when explaining complex, non-obvious business logic or domain constraints that cannot be inferred from clean code structure.

### 2.2 Character and Encoding Standards
- All source files, configuration manifests, documentation, and log outputs must strictly avoid emojis, emoticons, or non-standard Unicode characters.
- Use standard ASCII characters for string literals, error messages, and log entries.

### 2.3 Strict Typing
- TypeScript must operate in strict mode (`"strict": true`).
- The use of `any` is strictly prohibited. Use explicit interfaces, generic types, or `unknown` with runtime type narrowing.
- All external boundaries (HTTP request payloads, query parameters, environment variables) must be parsed and validated at runtime using Zod.

---

## 3. Backend Architectural Conventions (`apps/backend`)

The backend follows Clean Architecture combined with a Modular Monolith design.

### 3.1 Layering and Dependency Rule
Dependencies must point inward. Outer layers depend on inner layers; inner layers must never depend on outer layers.

```
[ Infrastructure Layer ] --> [ Application Layer ] --> [ Domain Layer ]
```

1. **Domain Layer (`modules/<name>/domain/`)**:
   - Contains pure business entities, value objects, domain errors, and repository interfaces (ports).
   - Must remain agnostic of frameworks, HTTP protocols, databases, or external libraries.
   - Forbidden imports: Express, MySQL libraries, ORMs, or infrastructure code.

2. **Application Layer (`modules/<name>/application/`)**:
   - Contains use case interactors, business orchestrations, and Data Transfer Object (DTO) contracts.
   - Coordinates domain entities and invokes domain repository ports.

3. **Infrastructure Layer (`modules/<name>/infrastructure/`)**:
   - Contains technical implementations (adapters), such as Express controllers, HTTP route definitions, database repositories, and Zod validation schemas.
   - Implements repository interfaces defined in the domain layer.

4. **Core Layer (`src/core/`)**:
   - Contains cross-cutting concerns: environment parsing, structured logging, global error handling, and security middleware.
   - Domain modules may consume core utilities (such as base error classes), but core must not depend on specific business modules.

### 3.2 Error Handling
- Never leak internal implementation details, raw SQL errors, or stack traces in HTTP responses in production environments.
- Throw strongly typed instances of `AppError` subclasses (`NotFoundError`, `BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `ValidationError`).
- Handle all uncaught errors in the centralized error-handling middleware.

---

## 4. Frontend Architectural Conventions (`apps/frontend`)

The frontend is built on Next.js App Router using a feature-driven structure.

### 4.1 Directory Structure
- **`src/app/`**: Next.js routing, layouts, and route handlers. Keep pages lean by delegating view logic to feature components.
- **`src/components/ui/`**: Reusable atomic UI components (Button, Card, Input, Modal).
- **`src/components/layout/`**: Layout wrappers (Sidebar, Header, Navigation).
- **`src/features/<feature>/`**: Domain-specific views, widgets, hooks, and local state management.
- **`src/lib/`**: Generic utilities, HTTP client wrappers, and formatters.
- **`src/types/`**: Shared interface definitions and API response contracts.

### 4.2 UI & Component Standards
- Prefer composition over monolithic component trees.
- Style components consistently using Tailwind CSS utility classes.
- Ensure all interactive elements have appropriate ARIA attributes for accessibility.

---

## 5. DevSecOps & Security Baseline

1. **Secret Management**:
   - Never commit API keys, database passwords, tokens, or private certificates to Git.
   - Use `.env.example` as a non-sensitive template.
   - All secrets must be provided via secure environment variables or vault mechanisms.

2. **Parameterized Queries**:
   - Raw SQL string concatenation is strictly prohibited to eliminate SQL injection vulnerabilities.
   - All database operations must use parameterized queries or type-safe query builders.

3. **Container Security & Image Tagging**:
   - Never use the `:latest` tag in any Dockerfile, docker-compose manifest, or deployment pipeline. All images must be pinned to explicit, immutable semantic versions or digest hashes to guarantee supply chain integrity and build reproducibility.
   - Containers must run as unprivileged, non-root users.
   - Use multi-stage Docker builds to minimize attack surface and image size.
   - Container images must pass vulnerability scanning without Critical or High severity findings.

---

## 6. Git & Contribution Workflow

### 6.1 Commit Message Ruleset
All commits must strictly adhere to the following scoped format:
```
feat(fitur): message
```
or when performing non-feature work:
```
<type>(fitur): message
```

Allowed types:
- `feat`: Implementation of a new feature, module, or baseplate
- `fix`: Correction of a defect or bug
- `refactor`: Code refactoring without behavioral alterations
- `docs`: Documentation updates
- `chore`: Tooling, configuration, or dependency updates
- `ci`: CI/CD workflows and security gate scripts

Ruleset specifications:
- The `fitur` token represents the affected module, feature, or component in lowercase (for example: `auth`, `sales`, `customers`, `orders`, `backend`, `frontend`, `baseplate`).
- The `message` must concisely explain what changed in lowercase with no trailing punctuation.
- Emojis, emoticons, and non-ASCII characters are strictly prohibited in commit messages.

Valid examples:
- `feat(baseplate): initialize monorepo architecture with clean code standards`
- `feat(auth): implement jwt verification and login endpoint`
- `feat(sales): add sales analytics kpi query interface`
- `fix(backend): correct port binding in environment validator`
- `refactor(frontend): modularize overview dashboard components`

### 6.2 Branching Strategy
- `main`: Production-ready branch. Protected from direct pushes.
- Feature branches: Created from `main` using the naming pattern `feat/<feature-name>` or `fix/<issue-name>`.
- All changes must pass automated linting, type checks, and security gates before merging.

---

## 7. Automated Testing Standards

Unit testing is an integral quality and security gate in the DevSecOps pipeline (Shift-Left validation).

### 7.1 Scope of Unit Testing
- **Backend**:
  - Domain entities and business invariant validation.
  - Application use cases (orchestration and business rules).
  - Validation schemas (Zod input constraints and edge cases).
  - Core middleware and utility logic (error formatting, request loggers).
- **Frontend**:
  - Utility functions and formatting helpers (`cn`, currency, dates).
  - Data transformation and mapping logic.
  - Custom domain hooks and isolated component rendering.

### 7.2 Test Characteristics
- **Fast and Isolated**: Unit tests must run locally and in CI within seconds.
- **Zero Infrastructure Dependencies**: Tests must not rely on live databases or external network endpoints. Use test doubles (mocks, fakes, or stubs) for repository interfaces.
- **Naming and Location**: Test files must be named `*.test.ts` or `*.spec.ts` located adjacent to the source file under test.
- **Deterministic**: Tests must produce identical results regardless of execution order or host environment.
- **Command**: Every package must expose an `npm test` script that executes all unit tests and exits with non-zero on failure.
