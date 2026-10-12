# Axon Sales Analytics Platform

An enterprise Business Intelligence (BI) and operational analytics platform designed with a DevSecOps-ready architecture, built upon the axon_dashboard_db operational store.

---

## Authors

- **Reza1290** ([GitHub Profile](https://github.com/Reza1290))
- **fawwazmw** ([GitHub Profile](https://github.com/fawwazmw))
- **subhanfauzan** ([GitHub Profile](https://github.com/subhanfauzan))

---

## Architectural Overview

The platform implements a multi-tier, modular system adhering to Clean Architecture principles and Shift-Left security practices:

- **Frontend Tier (`apps/frontend`)**: Next.js App Router, React, Tailwind CSS, TypeScript. Standalone container output for lightweight Docker distribution.
- **Backend Tier (`apps/backend`)**: Node.js, Express, TypeScript. Structured as a Modular Monolith with strict Clean Architecture boundaries (Domain, Application, Infrastructure).
- **Database Tier**: MySQL 8.0 hosting the axon_dashboard_db operational store with strict parameterization and access controls.
- **Security & DevSecOps**:
  - Centralized security filter chain (Helmet, CORS, rate limiting, request validation).
  - Runtime payload validation via Zod schemas.
  - Zero-vulnerability dependency baseline verified via continuous security audits.
  - Non-root container execution model.

For detailed development conventions and architectural guidelines, refer to [docs/conventions.md](docs/conventions.md).

---

## Repository Structure

```text
9_axon_dashboard/
├── .github/
│   └── workflows/          CI/CD pipelines for security gates and deployment
├── apps/
│   ├── backend/            Express API (Clean Architecture + Modular Monolith)
│   │   ├── src/
│   │   │   ├── core/       Shared cross-cutting infrastructure (config, errors, logger)
│   │   │   └── modules/    Domain business modules (auth, sales, customers, orders)
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── frontend/           Next.js App Router with Tailwind CSS
│       ├── src/
│       │   ├── app/        Next.js layouts, route handlers, and page views
│       │   ├── components/ Atomic UI and structural layout components
│       │   ├── features/   Feature-driven modules and business views
│       │   └── lib/        API client and formatting utilities
│       ├── package.json
│       └── tsconfig.json
│
├── compose/                Docker Compose orchestration configurations
├── docs/                   Engineering specifications and architecture conventions
│   └── conventions.md      Coding, architectural, and security guidelines
├── infra/                  Infrastructure manifests (Nginx, Fluent Bit, Prometheus)
├── policy/                 Policy-as-Code definitions (Rego, Conftest)
├── .gitignore              Security-hardened Git ignore rules
└── README.md               Project documentation and overview
```

---

## Getting Started

### Prerequisites

- Node.js (version 20 LTS or later recommended)
- npm (version 10 or later)
- MySQL 8.0 or Docker Engine

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd apps/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
4. Verify TypeScript compilation:
   ```bash
   npm run typecheck
   ```
5. Start development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd apps/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env.local
   ```
4. Verify TypeScript compilation and production build:
   ```bash
   npm run typecheck
   npm run build
   ```
5. Start development server:
   ```bash
   npm run dev
   ```

### Code Quality & Security Linting

To run static analysis and security linting:
```bash
# In apps/backend
npm run lint

# In apps/frontend
npm run lint
```

For VS Code or IntelliJ:
1. Install the official **ESLint** extension (`dbaeumer.vscode-eslint`).
2. Install the **SonarLint** extension (`SonarSource.sonarlint-vscode`) for real-time security hotspot and code smell detection.

---

## Security Policy

- All database queries must use prepared statements or type-safe query builders. Direct string interpolation in SQL queries is prohibited.
- No sensitive credentials, private keys, or certificates may be committed to this repository.
- Automated security testing (SAST, SCA, container image scanning) runs on all Pull Requests targeting the `main` branch.
- For complete threat modeling and sensitive data classification, refer to [docs/threat-model.md](docs/threat-model.md).
