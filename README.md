# Personal site

Shubham Bhattacharyya's portfolio, projects, blog and life, in one site. Each part has its own page:

- **About**: work, education and skills.
- **Projects**: pulled live from GitHub, with favourites shown first.
- **Play**: a few small apps and games that run in the page.
- **Blog**: posts written in Markdown from a private dashboard.
- **Life**: running, treks, music, food and videos, linking out to Instagram and YouTube.

Built with React 19, Vite, Tailwind CSS 4 and React Router 7. The blog's backend is an Express app that runs as a Vercel function from `api/`, with Postgres for posts.

## Editing the content

Almost everything personal lives in `src/config/site.js`: the name, intro, social links, the sections, the About page, the Play shelf, the Life page and which GitHub repos are featured. Lines marked `TODO` still need filling in.

## The Play page

The apps aren't in this repo. Each has its own, which tests, builds and publishes its web version to GitHub Pages, and `/play/<slug>` opens that page in a frame. So a change to an app shows up here by itself, and an app that breaks can only break its own frame.

To add an app:

1. In its repo, add `.github/workflows/web.yml`, copied as it is from [JavaScript-Pong](https://github.com/tutushubham/JavaScript-Pong). It needs `npm test`, and an `npm run build` that leaves a web page in `dist/`.
2. In that repo's settings, under Pages, set the source to GitHub Actions. GitHub Pages is free for public repos.
3. Here, add an entry to `playApps` in `src/config/site.js`. It gets a plain box as its character until it has one in `src/play/Pals.jsx`.

## Running it locally

```bash
npm install
cp .env.example .env      # then fill in the three values
npm run dev:api           # the API on http://localhost:5000
npm run dev               # the site on http://localhost:3000
```

Without `DATABASE_URL` the site still runs; the blog just says it's being set up.

## Environment variables

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | A Postgres connection string, for example from Neon. |
| `JWT_SECRET` | A random string of at least 32 characters. Make one with `openssl rand -base64 48`. |
| `OWNER_EMAIL` | The only email allowed to create the owner account. |
| `GITHUB_TOKEN`, `FACTORY_BOARD_OWNER`, `FACTORY_BOARD_NUMBER`, `FACTORY_REPOS` | Optional, for the factory dashboard below. |

The tables are created automatically the first time the API talks to the database.

## Factory dashboard

`/admin/factory` shows, to the logged-in owner only, what on a GitHub Project board is waiting for approval or blocked, the open pull requests each project's progress and the last cards shipped, as a board with its own look: an overview of all projects, a view for each one (tabs on a phone), and cards in a side panel. From a card the owner can approve, reject, move or comment on it; approving a high-risk card, or moving it anywhere work starts, asks for the password again. An open pull request can be squash-merged from the same page, without asking for the password again, when it has no conflicts and its CI passed: a GitHub Actions run, or, while Actions is off, a comment from the board owner's account saying `ci/run.ps1` passed at that commit on a branch that is up to date.

To connect it, create a classic GitHub token with the `repo` and `project` scopes and an expiry date, then set the four variables above in Vercel for **Production only** and redeploy. `FACTORY_REPOS` is a comma-separated `owner/name` list; nothing outside it is shown. The token can write to every repository you own, so treat it like a password.

Login allows 5 attempts in 15 minutes from one address, and a session lasts one day.

## Going live on Vercel

1. Add a Postgres database (Neon via the Vercel Marketplace has a free tier). It sets `DATABASE_URL` for you.
2. Add `JWT_SECRET` and `OWNER_EMAIL` in the project's environment variables.
3. Deploy, then open `/admin/setup` once to create your account with the owner email. After that, log in at `/admin/login`.

## Checks

```bash
npm run lint
npm test
npm run build
```
