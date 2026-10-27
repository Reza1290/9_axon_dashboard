# Responsive and Cross-Browser QA

Automated verification for dashboard rendering at the 768px breakpoint and on the major browser engines.

## Scope

- Pages: Overview, Sales Analytics, Customers, Orders and Inventory, Dead Stock, Vendor Contribution, Order Risk, Shipping SLA, Sales Representatives, Global Market Share.
- Viewports: 768x1024 and 1280x800.
- Assertions per page: level-1 heading renders, no loading state remains, no error alert, no horizontal page overflow, screenshot captured.
- Interaction checks: vendor ranking re-sorts server side, data tables scroll inside their wrapper, revenue trend chart spans its card width.

## How to run

Requirements: backend on port 5050, frontend on port 3000, seeded database.

```bash
cd apps/frontend
TMPDIR=/tmp npx playwright test --project=session --reporter=line
TMPDIR=/tmp npx playwright test --project=chrome --project=webkit --reporter=line
TMPDIR=/tmp npx playwright test --project=firefox --reporter=line   # where supported, see limitations
```

Credentials default to the seeded administrator account and can be overridden with `QA_ADMIN_EMAIL` and `QA_ADMIN_PASSWORD`. The base URL is configurable with `QA_BASE_URL`.

Artifacts: screenshots are written to `qa/e2e/` and test traces to `qa/e2e/test-results/` (both gitignored).

## Engine coverage

| Engine | Project | Status |
| --- | --- | --- |
| Chromium (Chrome and Edge rendering engine) | `chrome` | Automated suite passing |
| WebKit (Safari rendering engine) | `webkit` | Automated suite passing |
| Gecko (Firefox) | `firefox` | Blocked on macOS 27 host, see below |

## Known limitations

1. macOS 27.0.1 with Firefox 155 and the Playwright Firefox 157 build fails to start any profile, including `about:blank`, with `Could not find profile folder`. The failure reproduces outside this application and outside Playwright (plain binary launch and geckodriver with both `/tmp` and non-symlinked profile roots). Run the `firefox` project on macOS 26 or lower, or in CI Linux, where the engine launches.
2. Playwright ships a single engine build per browser family, so "last two versions" is covered by engine parity rather than version matrices. For strict two-version coverage, run the suite in CI against multiple container images or a device farm.
3. Microsoft Edge is not installed on the QA host. Edge shares the Blink engine with Chromium, so `chrome` covers its rendering behavior; a dedicated `channel: "msedge"` project can be added where Edge is available.
4. The backend login rate limiter allows a limited number of attempts per window. Repeated suite runs against a dev backend can trigger a 15 minute lockout; restart the backend process to reset the in-memory counter.
