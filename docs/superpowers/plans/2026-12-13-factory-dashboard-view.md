# Factory Dashboard Step 1 (view only) Implementation Plan

**Goal:** An owner-only `/admin/factory` page showing what needs the owner and each project's progress, with login limits in place first.

**Architecture:** New Express router under `/api/admin/factory` calling GitHub's GraphQL API through an injectable `graphql(query, variables)` function, so tests use a fake. React pages under `/admin/factory`.

**Spec:** `docs/superpowers/specs/2026-12-13-factory-dashboard-design.md` (step 1). Executed natively in one session.

## Global Constraints
- 5 failed logins in 15 minutes per address, counted in Postgres; sessions last 1 day.
- Settings only from `GITHUB_TOKEN`, `FACTORY_BOARD_OWNER`, `FACTORY_BOARD_NUMBER`, `FACTORY_REPOS`.
- Only repositories in `FACTORY_REPOS` and cards on that one board are ever returned.
- No new dependencies. Without settings the page says "not connected".

## Review Focus
- Parallel login guesses must not slip past the limit: the attempt is counted before the password check.
- A board with more than 100 items must be paged.
- A card in a repository outside the list, or not on the board, is refused.
- A GitHub error must not leak the token.

## Task 1: Login limits and sessions
Files: `server/limiter.js`, `server/app.js`, `server/auth.js`, `server/db.js`, `server/limiter.test.js`.
Interfaces: `createLimiter(store, {max, windowMinutes})` -> `{ attempt(key), clear(key) }`; `attempt` throws `HttpError(429)`. `createApp({ requireAuth, attempts, factory, login })`.
Tests: sixth attempt refused; success clears the count; `TOKEN_TTL` is `1d`.

## Task 2: GitHub client and read API
Files: `server/factory/{config,github,board,routes}.js`, `server/factory.test.js`.
Interfaces: `readConfig(env)` -> `{token, owner, number, repos:Set}` or `null`; `createGraphql(token, fetchImpl)` -> `graphql(query, variables)`; `loadOverview(graphql, config)` -> `{needsYou, blocked, pulls, projects}`; `loadCard(graphql, config, repo, number)`. Routes: `GET /overview`, `GET /cards/:owner/:repo/:number`.
Tests: logged out 401; not configured `{configured:false}`; paging; repository filter; card off the board 404; GitHub failure is 502 without the token.

## Task 3: Pages
Files: `src/pages/admin/Factory.jsx`, `src/pages/admin/FactoryCard.jsx`, `src/App.jsx`, `src/pages/admin/Dashboard.jsx`.
Check: lint, build, and a look in a browser at phone and desktop width against fake data.

## Task 4: CI and docs
Files: `.github/workflows/ci.yml`, `package.json` (test glob), `README.md`, `.env.example`.
Check: `npm run lint && npm test && npm run build`.
