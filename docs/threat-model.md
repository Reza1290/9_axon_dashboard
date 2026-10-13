# Threat Modeling & Sensitive Data Classification

## 1. Overview
This document formalizes the sensitive data classification, role-based boundary definitions, and STRIDE threat analysis for the Axon Sales Analytics Platform in compliance with ticket DK-8 and DevSecOps best practices.

---

## 2. Sensitive Data Classification

| Entity / Table | Column / Field | Classification | Access Constraint | Rationale / Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| `axon_dashboard_db.users` | `password_hash` | Restricted / Critical | System internal only | Hashed with bcrypt (cost factor 10); never exposed via API responses. |
| `axon_dashboard_db.users` | `email` | Confidential | Self, Admin | User identity; omitted from public endpoints. |
| `classicmodels.customers` | `creditLimit` | Confidential / Financial | Executive, Manager, Admin | Masked and omitted completely from `STAFF` responses via `CustomerRoleDTO`. |
| `classicmodels.products` | `buyPrice` | Confidential / Cost Data | Executive, Manager, Admin | Masked and omitted completely from `STAFF` responses via `ProductRoleDTO`. |
| `classicmodels.orders` | `comments` | Internal / Commercial | Executive, Manager, Admin | Contains sensitive fulfillment instructions and dispute history. |
| `classicmodels.payments` | `amount`, `checkNumber` | Confidential / Financial | Executive, Manager, Admin | Financial transaction records scoped to regional management. |

---

## 3. Role & Regional Territory Boundaries

The platform locks access boundaries across four explicit roles:

1. **`ADMINISTRATOR`**:
   - Scope: System administration, user provisioning, global operational oversight.
   - Regional Constraint: None (global view).

2. **`EXECUTIVE`**:
   - Scope: Full BI analytics, global sales metrics, executive financial reports.
   - Regional Constraint: None (global view).
   - Sensitive Columns: Can view `creditLimit`, `buyPrice`, `comments`, and financial margins.

3. **`MANAGER`**:
   - Scope: Regional operational analytics.
   - Regional Constraint: Scoped to assigned office code (e.g., Tokyo `5`, Sydney `6`, San Francisco `1`) and direct/indirect reporting lines (`reportsTo`).
   - Sensitive Columns: Can view `creditLimit` and `buyPrice` within their regional boundary.

4. **`STAFF` (Sales Representative)**:
   - Scope: Operational sales management for assigned accounts.
   - Regional Constraint: Strictly scoped to customers where `customers.salesRepEmployeeNumber = user.employeeNumber`.
   - Sensitive Columns: `creditLimit` and `buyPrice` are stripped at the DTO layer prior to serialization.

---

## 4. STRIDE Threat Model per Data Flow

| Threat Category | Potential Attack Vector | Impact | Engineering Mitigation | Verification Mechanism |
| :--- | :--- | :--- | :--- | :--- |
| **Spoofing** | Credential guessing, session hijacking, counterfeit identity tokens. | Unauthorized access as another employee or executive. | Strong password hashing (bcrypt), signed JWT with expiration, transmission strictly via HttpOnly, Secure, SameSite cookies. | Automated unit tests on `auth.middleware` and `jwt-token-service`. |
| **Tampering** | Parameter manipulation, modifying query filters or SQL payloads. | Unauthorized data modification or database compromise. | 100% Parameterized SQL queries, runtime input validation with Zod allowlists, rejecting unknown parameters. | Semgrep SAST scan in CI, unit tests for validation schemas. |
| **Repudiation** | Disputing authenticated actions or failed access attempts. | Inability to audit security breaches or unauthorized attempts. | Centralized structured audit logging (Pino + Fluent-Bit) recording user ID, IP address, timestamp, and HTTP method. | Fluent-Bit pipeline integration and test verification. |
| **Information Disclosure** | Data leakage of `creditLimit` or `buyPrice` to sales representatives. | Commercial margin leak, customer financial exposure. | Role-based DTO transformers (`CustomerRoleDTO`, `ProductRoleDTO`) stripping unauthorized fields before response delivery. | Automated matrix test in `role-endpoint-matrix.test.ts` (DK-24). |
| **Denial of Service** | Heavy query flooding, brute-force password login attempts. | Service degradation or exhaustion of database connection pool. | Rate limiting on authentication (5 attempts / 15 minutes) and API query endpoints (100 requests / minute) via Express rate-limit and Nginx. | Unit tests and Nginx reverse proxy rate limiting zones. |
| **Elevation of Privilege** | Horizontal or vertical privilege escalation by bypassing client checks. | Sales representative querying executive endpoints or other reps' customers. | Server-side RBAC middleware (`requireRoles`) and row-level SQL filtering (`WHERE c.salesRepEmployeeNumber = :id`). | Automated 401/403 test matrix covering all 4 roles across core endpoints. |

---

## 5. Security Gates & Enforcement
All pull requests must pass the automated security gates defined in `.github/workflows/01-pr-security-gate.yml`:
1. **Gitleaks**: Scanning 100% of git commit history for credentials and secrets.
2. **Semgrep**: Scanning code for OWASP Top 10, TypeScript, JavaScript, and React patterns.
3. **OPA & Conftest**: Verifying container policies (non-root users, prohibited `:latest` tags).
4. **npm audit**: Enforcing 0 High or Critical third-party vulnerabilities.
5. **Vitest**: Verifying role matrix and authorization boundaries before merge.

---

## 6. Scanner Rule Calibration & Exception Justification (DK-37)
In compliance with Jira ticket DK-37 ("Kalibrasi aturan scanner dan dokumentasi pengecualian: False positive ditekan, setiap pengecualian punya alasan dan persetujuan tertulis"):

1. **SCA Production Scope Calibration (`--omit=dev`)**:
   - **Tool**: `npm audit` in PR Security Gate pipeline.
   - **Calibration**: Configured with `--omit=dev --audit-level=high`.
   - **Rationale**:
     - Frontend artifacts are produced via Next.js multi-stage Docker build utilizing `output: standalone`. Only compiled server JS and explicit production dependencies run in production.
     - Build-time styling tools (such as `tailwindcss@3` and its internal devDependency `chokidar@3` / `braces@3`) are discarded during the builder stage and never deployed inside the runtime container.
     - Production vulnerabilities (such as `next@16.4.0` critical RCE fix) are strictly audited and must maintain zero High or Critical vulnerabilities.
   - **Status**: Approved and formalized for CI pipeline security gates.

---

## 7. Dynamic Application Security Testing (DAST) - OWASP ZAP (DK-40 & DK-41)
In compliance with tickets DK-40 ("SEC-08 OWASP ZAP terhadap staging") and DK-41 ("Perbaikan temuan DAST: Nol temuan Critical/High di ZAP"):

1. **Pipeline Stage Integration**:
   - DAST runs as an automated stage (`dast-staging-scan`) in `02-staging-delivery.yml` immediately after staging deployment.
   - It performs automated spidering, forced browsing, and baseline fuzzing against the live staging application stack (`http://localhost:${HTTP_PORT}`).

2. **Artifact Retention**:
   - Every scan generates structured reports in HTML (`zap-staging-report.html`), JSON (`zap-staging-report.json`), and Markdown (`zap-staging-report.md`).
   - Reports are automatically uploaded and archived as GitHub Actions workflow artifacts (`zap-staging-dast-reports`) with 30-day retention.

3. **Security Gate Threshold (DK-41)**:
   - Automated parser inspects `zap-staging-report.json` for risk codes `3` (High) and `4` (Critical).
   - If any High or Critical vulnerabilities are detected, the pipeline fails and blocks promotion to production.
