# Factory dashboard: design

Status: waiting for the owner's approval. Size: a project, built in three steps.

## Intent
The owner manages the AI app factory from several places (GitHub board, issues, pull requests, chat). This page, inside the personal site, shows what needs them and lets them act on it, from a phone or a laptop, without using any Claude plan usage.

## Goals
- See what needs the owner first, then progress per project.
- Approve or reject, move and comment on cards; merge pull requests.
- Cost nothing to run: no new paid service, no Claude session needed to view or act.

## Non-goals
Starting Claude runs, creating cards or issues, Notion, Vercel's API, more than one user, the React Native Projects page.

## Anti-goals
- A visitor seeing anything about private repositories.
- A way to run arbitrary GitHub operations through the site.
- A second copy of the board's state that can drift from GitHub.

## Approaches
| Approach | Trade-off |
|---|---|
| **The server calls GitHub directly (chosen)** | Live and instant, no Claude usage, least to build. The site holds a token with broad write access. |
| The site queues decisions; the daily factory run applies them | No token on the site. Up to a day late, uses plan usage, needs a sync job and a snapshot. |
| A GitHub App instead of a personal token | Narrower access, but not confirmed to work with a board owned by a user account. |

Chosen by the owner: GitHub has direct APIs for the board, comments and pull requests, and this is also the cheaper option.

## The page
`/admin/factory`, behind the existing owner login, linked from `/admin`, not indexed by search engines, usable on a phone, in the site's visual style but denser.

1. **Needs you**: cards in Approval Required (with the latest comment on each), cards in Blocked, open pull requests with their check state.
2. **Projects**: one block per value of the board's `Project` field: counts by column, P1 to P3 progress, and its open cards, filterable by column.
3. **Card detail**: title, fields, description, comments, link to GitHub, actions.

Issue and comment text is shown as sanitised Markdown (`marked` and `DOMPurify`, already in the project).

## Actions
| Action | What it does | Guard |
|---|---|---|
| Approve | Comments `**Owner** Approved.` plus any note, then moves the card to Ready | Card is still in Approval Required. High risk asks for the password again |
| Reject | Comments `**Owner** Rejected:` and the reason, then moves it to Blocked | A reason is required |
| Move | Sets the Status column | Done is not offered: closing the issue is what finishes a card |
| Comment | Adds a comment starting `**Owner**` | |
| Merge | Squash-merges a pull request | No password beyond the login (owner, 2026-12-14); checks green; no conflicts; branch is in the same repository (no forks); the head commit is the one the owner looked at. Checks green means no failed or running check, plus a successful GitHub Actions run or, while Actions is off, the owner account's comment that `ci/run.ps1` passed at that commit on an up-to-date branch |

Before any action the server reads the card or pull request again. If a comment posts but the move fails, the page says so, and retrying does not post a second comment.

## Server
- New routes under `/api/admin/factory`, in their own module, using the existing `requireAuth`. One small GitHub client module calls the GraphQL API.
- Settings, all environment variables so that no private name is committed to this public repository: `GITHUB_TOKEN`, `FACTORY_BOARD_OWNER`, `FACTORY_BOARD_NUMBER`, `FACTORY_REPOS`.
- Every read and write is limited to repositories in `FACTORY_REPOS` and to that one board.
- Without the settings the page says "not connected" and the rest of the site works as before.
- GitHub errors and rate limits are shown as plain messages; the token never appears in a response or a log.

## Login hardening (before any action ships)
- Limit failed logins and password re-entries to 5 in 15 minutes per address, counted in Postgres.
- Sessions last 1 day instead of 7.

## Token
The owner creates a classic GitHub token with `repo` and `project` scopes and an expiry date, and adds it in Vercel for Production only. Claude never sees or enters it. Preview builds have no token. Tests use a fake GitHub client.

## Factory changes (a separate pull request in the factory repository, merged by the owner)
- A `**Owner** Approved.` comment newer than the approval request counts as the approval, so the daily run does not send the card back.
- The Dashboard section of `ARCHITECTURE.md` points to this page. The board's Insights charts stay for cost and estimates.

## Steps
1. View only, login hardening, and CI in this repository (lint, test, build).
2. Card actions and the factory changes.
3. Merging.

## Tests
`node --test`, against the fake client: each route refuses a logged-out caller; repositories outside the list are refused; fork pull requests are refused; merge refuses a moved head or red checks; approve refuses a card that already moved; a retry posts no second comment; the sixth failed login is refused. Lint and build pass. One manual pass on the live site with a real card.

## Left to the builder
Component layout, the GraphQL queries and their paging, short in-request caching.
