# Personal site

Shubham Bhattacharyya's portfolio, projects, blog and life, in one site. Each part has its own page:

- **About**: work, education and skills.
- **Projects**: pulled live from GitHub, with favourites shown first.
- **Blog**: posts written in Markdown from a private dashboard.
- **Life**: running, treks, music, food and videos, linking out to Instagram and YouTube.

Built with React 19, Vite, Tailwind CSS 4 and React Router 7. The blog's backend is an Express app that runs as a Vercel function from `api/`, with Postgres for posts.

## Editing the content

Almost everything personal lives in `src/config/site.js`: the name, intro, social links, the sections, the About page, the Life page and which GitHub repos are featured. Lines marked `TODO` still need filling in.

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

The tables are created automatically the first time the API talks to the database.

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
