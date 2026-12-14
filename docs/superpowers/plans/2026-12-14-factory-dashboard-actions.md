# Factory Dashboard Step 2 (card actions) Implementation Plan

**Goal:** From `/admin/factory` the owner can approve, reject, move and comment on cards.

**Architecture:** One new module, `server/factory/actions.js`, reads the card again, checks the guards and sends GraphQL mutations through the same injectable `graphql` function. One new component holds the forms on the card page.

**Spec:** `docs/superpowers/specs/2026-12-13-factory-dashboard-design.md` (step 2). Executed natively.

## Global Constraints
- Approve: `**Owner** Approved.` plus any note, then Ready. Only from Approval Required.
- Reject: `**Owner** Rejected:` and a required reason, then Blocked. Only from Approval Required.
- Comment: starts `**Owner**`. Move never offers Done; a closed card cannot be moved.
- High risk asks for the password again, counted by the same 5 in 15 minutes limit.
- Only listed repositories and the one board. No new dependencies.

## Review Focus
- A retry after a failed move must not post a second comment, but a new approval request gets a new one.
- Move must not be a way around the password: leaving Approval Required on a high-risk card needs it too.
- A wrong password must not log the owner out (answer 403, not 401).
- A card that changed since the page loaded is refused, not overwritten.
- Text that is not a string, or over 5000 characters, is refused.

## Task 1: Actions API
Files: `server/factory/{actions,board,routes}.js`, `server/app.js`, `server/factory.test.js`.
Interfaces: `readCard(graphql, config, repo, number)` -> `{card, ids: {issue, item, project, field, options}}`; `actOnCard(graphql, config, repo, number, {action, note, to, from, password}, confirm)` -> `{card}`; `confirm(password)` throws 403 or 429. Route: `POST /cards/:owner/:repo/:number`. The card gains `columns` (move targets).
Tests: each action's comment and column; stale card 409; high risk without the password 403; reject without reason 400; failed move then retry posts one comment; closed card refused; unlisted repository 404; wrong password 403 and the sixth 429.

## Task 2: Card page
Files: `src/pages/admin/FactoryCard.jsx`, `src/pages/admin/CardActions.jsx`, `README.md`.
Check: `npm run lint && npm test && npm run build`, then a browser look at phone and desktop width against fake data.

## Task 3: Factory rules (factory repository, own pull request)
An owner-authored `**Owner** Approved.` comment newer than the approval request counts as approval; agents never write `**Owner**`; the Dashboard section of `ARCHITECTURE.md` names the page. Check: `scripts/check-size.ps1`.
