# CI/CD Pipeline Runbook & Operational Guide

## 1. Overview & Architecture
This runbook provides complete operational documentation for the Axon Sales Analytics Platform CI/CD pipelines. It guides all team members on how to execute, monitor, and troubleshoot the 3-tier DevSecOps delivery pipeline.

```
+-----------------------------------------------------------------------------------+
| 1. Pull Request Gate (01-pr-security-gate.yml)                                    |
|    - Secret Scan (Gitleaks)                                                       |
|    - SAST (Semgrep OWASP Top 10)                                                  |
|    - Policy-as-Code (OPA & Conftest)                                              |
|    - Unit Testing (Vitest 54/54 backend, 5/5 frontend)                           |
|    - SCA Dependency Audit (npm audit --omit=dev --audit-level=high)               |
+-----------------------------------------------------------------------------------+
                                        | (Merge into main)
                                        v
+-----------------------------------------------------------------------------------+
| 2. Staging Delivery (02-staging-delivery.yml)                                     |
|    - Automated Build (ghcr.io/<owner>/axon-*:sha-<sha> & :staging)                |
|    - Container Vulnerability Scan (Trivy: 0 CRITICAL allowed)                     |
|    - SBOM Generation (Syft / Anchore SPDX JSON)                                   |
|    - Auto-Deploy Staging Stack (Port 8080, DB 3307, /opt/axon/axon-staging)       |
+-----------------------------------------------------------------------------------+
                                        | (Git tag v* push)
                                        v
+-----------------------------------------------------------------------------------+
| 3. Production Release (03-production-release.yml)                                 |
|    - Promote Staging Image to Semantic Version Tag                                |
|    - Cryptographic Image Signing (Cosign Keyless / Keyed Signature)               |
|    - Container Security Audit (Trivy: 0 CRITICAL & HIGH allowed)                  |
|    - GitHub Release Package (SBOMs, Audit JSON, Deployment Tarball)               |
|    - Isolated Production Stack (Port 80, DB 3306, /opt/axon/axon-prod)            |
+-----------------------------------------------------------------------------------+
```

---

## 2. Environments & Isolation Matrix

The staging and production environments are strictly separated across all operational dimensions:

| Dimension | Staging Environment | Production Environment |
| :--- | :--- | :--- |
| **Pipeline Trigger** | Automatic on push/merge to `main` | Automatic on push of tag `v*` (e.g. `v1.0.0`) |
| **Compose Project** | `axon-staging` | `axon-prod` |
| **Host Directory** | `/opt/axon/axon-staging` | `/opt/axon/axon-prod` |
| **Public HTTP Port** | `8080` (or `vars.HTTP_PORT`) | `80` (or `vars.HTTP_PORT`) |
| **Backend API Port** | `5001` (internal `5000`) | `5000` |
| **Frontend Web Port** | `3001` (internal `3000`) | `3000` |
| **Database Port** | `3307` (internal `3306`) | `3306` |
| **Database Name** | `axon_dashboard_staging_db` | `axon_dashboard_db` |
| **Database User** | `axon_staging_user` | `axon_user` |
| **GitHub Environment** | `staging` | `production` |
| **Container Images** | `ghcr.io/<owner>/axon-*:staging` | `ghcr.io/<owner>/axon-*:v*` |
| **Image Verification** | Trivy vulnerability scan | Trivy scan + Cosign cryptographic signature |

---

## 3. Local Pre-Flight Verification Checklist

Before pushing commits or opening a PR, developers should run the following commands locally:

```bash
# 1. Backend Verification
cd apps/backend
npm test
npm run lint
npm run typecheck

# 2. Frontend Verification
cd ../frontend
npm test

# 3. Security Audit Verification
npm audit --omit=dev --audit-level=high
cd ../backend
npm audit --omit=dev --audit-level=high

# 4. Policy Unit Tests
cd ../..
opa test policy/ -v
```

---

## 4. How to Deploy to Staging (Continuous Delivery)

1. **Open Pull Request**: Create branch `feat/<feature-name>` and open PR targeting `main`.
2. **Review Checks**: Ensure all 5 jobs in `01 - Pull Request Security & Quality Gate` pass green.
3. **Merge Pull Request**: Merge into `main` using standard squash or rebase merge.
4. **Automated Deployment**:
   - `02 - Staging Continuous Delivery` automatically triggers on `push` to `main`.
   - The runner builds images, runs Trivy, pushes to GHCR, and executes `docker compose up -d` on the staging host.
5. **Verify Staging Health**:
   ```bash
   curl -f http://<staging-host>:8080/health
   # Expected Output: healthy
   ```

---

## 5. How to Deploy to Production (Release Gate)

1. **Verify Staging**: Ensure staging has been validated and tested.
2. **Create and Push Semantic Release Tag**:
   ```bash
   git checkout main
   git pull origin main
   git tag -a v1.0.0 -m "release: axon analytics platform v1.0.0"
   git push origin v1.0.0
   ```
3. **Automated Release Pipeline**:
   - `03 - Production Release` triggers on tag push.
   - Images are signed with Cosign, archived with SBOMs, and deployed to `/opt/axon/axon-prod`.
4. **Verify Production Health**:
   ```bash
   curl -f http://<production-host>:80/health
   # Expected Output: healthy
   ```

---

## 6. Troubleshooting Common Pipeline Failures

### A. Gitleaks Fails with HTTP 403 (*Resource not accessible by integration*)
- **Cause**: Workflow missing `pull-requests: read` permission.
- **Fix**: Ensure `permissions` block has `pull-requests: read` in `.github/workflows/01-pr-security-gate.yml`.

### B. Dependabot Missing Cooldown (*Semgrep Finding*)
- **Cause**: Packages lack 7-day cooldown guard.
- **Fix**: Ensure each ecosystem in `.github/dependabot.yml` contains `cooldown: default-days: 7`.

### C. Nginx Reverse Proxy Smuggling / Host Warnings
- **Cause**: Forwarding raw `$host` or unneeded `Upgrade` headers.
- **Fix**: Use `$server_name` for `proxy_set_header Host` and omit WebSocket headers on static/SSR routes.

### D. Staging Port Collisions
- **Cause**: Ports 8080/3307 already occupied.
- **Fix**: Update GitHub Environment variables `HTTP_PORT` and `DB_PORT` under Settings > Environments > staging.
