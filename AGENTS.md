# Repository Ruleset & Agent Guidelines

## Commit Message Ruleset
All commits must strictly follow the format:
```
feat(fitur): message
```
or when performing non-feature operations:
```
<type>(fitur): message
```
Allowed types: `feat`, `fix`, `refactor`, `docs`, `chore`, `ci`.
The `fitur` scope indicates the targeted feature, module, or component (e.g. `auth`, `sales`, `customers`, `orders`, `backend`, `frontend`, `baseplate`).
Do not use emojis, emoticons, or non-ASCII characters in commit messages.

## Code Standards
- Adhere strictly to Clean Code and Clean Architecture principles.
- Do not include noisy inline comments (such as sequential numbering `// 1.`, delimiters `// ===`, or redundant comments).
- Do not use emojis, emoticons, or non-ASCII characters anywhere in source code, logs, or comments.
- Maintain strict TypeScript typing with zero `any`.

## Unit Testing Standards
- All domain entities, use cases, validation schemas, and core utilities must be covered by automated unit tests.
- Unit tests must execute in complete isolation without external network or database dependencies (use test doubles/mocks for repository interfaces).
- Test file naming convention: `*.test.ts` or `*.spec.ts`.
- All tests must pass cleanly (`npm test`) before creating commits or Pull Requests.

## Container & Supply Chain Security Standards
- Never use the `:latest` tag in any Dockerfile, docker-compose, or deployment manifest.
- All container images must be pinned to explicit, immutable semantic versions or content digest hashes.
- All containers must run as unprivileged non-root users.
