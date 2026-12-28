import express from 'express';
import { query, isDatabaseConfigured } from './db.js';
import { HttpError, validatePostInput } from './validate.js';
import { createLimiter } from './limiter.js';
import { factoryRouter } from './factory/routes.js';
import {
  createOwner,
  login as checkLogin,
  optionalAuth,
  publicUser,
  requireAuth as checkAuth,
  setupNeeded,
  signToken,
} from './auth.js';
import { lifeRouter } from './life.js';
import { videosRouter } from './videos.js';
import { reactionsRouter } from './reactions.js';

const PAGE_SIZE = 9;

// A post is live once it is published and its publish time has come.
// A published post with a time still ahead stays hidden until then, which is how scheduling works.
const LIVE = 'published = true AND published_at <= now()';
// Publishing now keeps a live post's original date, and pulls a scheduled time forward to now.
const PUBLISH_NOW = 'CASE WHEN published_at IS NULL OR published_at > now() THEN now() ELSE published_at END';

function toPost(row, { withBody = false } = {}) {
  const post = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverUrl: row.cover_url,
    tags: row.tags,
    published: row.published,
    publishedAt: row.published_at,
    // Published with a time still ahead: hidden from readers until then.
    scheduled: Boolean(row.published && row.published_at && new Date(row.published_at) > new Date()),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    views: row.views,
  };
  // Unique readers and claps, filled in where the query adds them.
  if (row.readers !== undefined) post.readers = row.readers;
  if (row.claps !== undefined) post.claps = row.claps;
  if (withBody) post.body = row.body;
  return post;
}

async function uniqueSlug(base, excludeId = null) {
  let slug = base;
  for (let i = 2; i < 100; i += 1) {
    const { rows } = await query(
      'SELECT 1 FROM posts WHERE slug = $1 AND ($2::int IS NULL OR id <> $2)',
      [slug, excludeId],
    );
    if (rows.length === 0) return slug;
    slug = `${base}-${i}`;
  }
  throw new HttpError(409, 'Could not find a free address for this post. Try another title.');
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// The options replace the database and GitHub in tests.
export function createApp({
  login = checkLogin,
  attempts = createLimiter(),
  requireAuth = checkAuth,
  factory,
  reactions,
} = {}) {
  const app = express();
  app.disable('x-powered-by');
  const api = express.Router();
  api.use(express.json({ limit: '1mb' }));
  api.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  api.get('/health', wrap(async (_req, res) => {
    if (!isDatabaseConfigured()) {
      return res.json({ ok: true, database: 'not_configured', setupNeeded: false });
    }
    try {
      const needed = await setupNeeded();
      res.json({ ok: true, database: 'connected', setupNeeded: needed });
    } catch {
      res.status(503).json({ ok: false, database: 'unreachable', setupNeeded: false });
    }
  }));

  // Auth: one owner account, created once on /admin/setup.
  api.get('/auth/setup', wrap(async (_req, res) => {
    res.json({ needed: await setupNeeded(), ownerEmailSet: Boolean(process.env.OWNER_EMAIL) });
  }));

  api.post('/auth/setup', wrap(async (req, res) => {
    const user = await createOwner(req.body || {});
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  }));

  // Logins and password re-entries share one limit per address.
  async function checkPassword(req, credentials) {
    // Vercel sets x-real-ip itself, so a caller cannot choose it there.
    const key = req.get('x-real-ip') || req.socket.remoteAddress || 'unknown';
    await attempts.attempt(key);
    const user = await login(credentials);
    await attempts.clear(key);
    return user;
  }

  // 403, not 401: the page treats 401 as a dead session and would log the owner out.
  async function confirmPassword(req, password) {
    if (typeof password !== 'string' || !password) throw new HttpError(403, 'Enter your password to do this.');
    try {
      await checkPassword(req, { email: req.user.email, password });
    } catch (err) {
      if (err.status === 401) throw new HttpError(403, 'That password does not match.');
      throw err;
    }
  }

  api.post('/auth/login', wrap(async (req, res) => {
    const user = await checkPassword(req, req.body || {});
    res.json({ token: signToken(user), user: publicUser(user) });
  }));

  api.get('/auth/me', requireAuth, (req, res) => {
    res.json({ user: publicUser(req.user) });
  });

  // Public posts.
  api.get('/posts', wrap(async (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const tag = typeof req.query.tag === 'string' ? req.query.tag.toLowerCase() : null;
    const params = [];
    let where = `WHERE ${LIVE}`;
    if (tag) {
      params.push(tag);
      where += ` AND $${params.length} = ANY(tags)`;
    }
    const total = (await query(`SELECT COUNT(*)::int AS n FROM posts ${where}`, params)).rows[0].n;
    params.push(PAGE_SIZE, (page - 1) * PAGE_SIZE);
    const { rows } = await query(
      `SELECT * FROM posts ${where}
       ORDER BY published_at DESC NULLS LAST, id DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );
    const tags = (await query(
      `SELECT t AS tag, COUNT(*)::int AS count
       FROM posts, unnest(tags) AS t WHERE ${LIVE}
       GROUP BY t ORDER BY count DESC, t ASC LIMIT 30`,
    )).rows;
    res.json({
      posts: rows.map((r) => toPost(r)),
      tags,
      page,
      pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      total,
    });
  }));

  api.get('/posts/:slug', optionalAuth, wrap(async (req, res) => {
    const { rows } = await query('SELECT * FROM posts WHERE slug = $1', [req.params.slug]);
    const row = rows[0];
    const live = Boolean(row?.published && row.published_at && new Date(row.published_at) <= new Date());
    if (!row || (!live && !req.user)) throw new HttpError(404, 'Post not found.');
    if (live && !req.user) {
      await query('UPDATE posts SET views = views + 1 WHERE id = $1', [row.id]);
    }
    res.json({ post: toPost(row, { withBody: true }) });
  }));

  // Owner-only post management.
  const admin = express.Router();
  admin.use(requireAuth);

  admin.get('/posts', wrap(async (_req, res) => {
    const { rows } = await query(
      `SELECT p.*,
         (SELECT COUNT(*)::int FROM post_reads r WHERE r.slug = p.slug) AS readers,
         (SELECT COUNT(*)::int FROM post_claps c WHERE c.slug = p.slug) AS claps
       FROM posts p ORDER BY updated_at DESC`,
    );
    res.json({ posts: rows.map((r) => toPost(r)) });
  }));

  admin.get('/posts/:id', wrap(async (req, res) => {
    const { rows } = await query('SELECT * FROM posts WHERE id = $1', [Number(req.params.id) || 0]);
    if (!rows[0]) throw new HttpError(404, 'Post not found.');
    res.json({ post: toPost(rows[0], { withBody: true }) });
  }));

  admin.post('/posts', wrap(async (req, res) => {
    const input = validatePostInput(req.body);
    const slug = await uniqueSlug(input.slug);
    const { rows } = await query(
      `INSERT INTO posts (slug, title, excerpt, body, cover_url, tags, published, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 THEN COALESCE($8::timestamptz, now()) ELSE NULL END)
       RETURNING *`,
      [slug, input.title, input.excerpt, input.body, input.coverUrl, input.tags, input.published, input.publishAt],
    );
    res.status(201).json({ post: toPost(rows[0], { withBody: true }) });
  }));

  admin.put('/posts/:id', wrap(async (req, res) => {
    const id = Number(req.params.id) || 0;
    const input = validatePostInput(req.body);
    const slug = await uniqueSlug(input.slug, id);
    const before = (await query('SELECT slug FROM posts WHERE id = $1', [id])).rows[0];
    const { rows } = await query(
      `UPDATE posts SET
         slug = $1, title = $2, excerpt = $3, body = $4, cover_url = $5, tags = $6,
         published = $7,
         published_at = CASE WHEN $7 THEN COALESCE($9::timestamptz, ${PUBLISH_NOW}) ELSE NULL END,
         updated_at = now()
       WHERE id = $8 RETURNING *`,
      [slug, input.title, input.excerpt, input.body, input.coverUrl, input.tags, input.published, id, input.publishAt],
    );
    if (!rows[0]) throw new HttpError(404, 'Post not found.');
    // A new address keeps the post's views and claps.
    if (before && before.slug !== slug) {
      await query('UPDATE post_reads SET slug = $1 WHERE slug = $2', [slug, before.slug]);
      await query('UPDATE post_claps SET slug = $1 WHERE slug = $2', [slug, before.slug]);
    }
    res.json({ post: toPost(rows[0], { withBody: true }) });
  }));

  // Publish or unpublish without resending the whole post.
  admin.patch('/posts/:id', wrap(async (req, res) => {
    const id = Number(req.params.id) || 0;
    if (typeof req.body?.published !== 'boolean') throw new HttpError(400, 'Send published as true or false.');
    const { rows } = await query(
      `UPDATE posts SET
         published = $1,
         published_at = CASE WHEN $1 THEN ${PUBLISH_NOW} ELSE NULL END,
         updated_at = now()
       WHERE id = $2 RETURNING *`,
      [req.body.published, id],
    );
    if (!rows[0]) throw new HttpError(404, 'Post not found.');
    res.json({ post: toPost(rows[0], { withBody: true }) });
  }));

  admin.delete('/posts/:id', wrap(async (req, res) => {
    const { rows } = await query('DELETE FROM posts WHERE id = $1 RETURNING slug', [Number(req.params.id) || 0]);
    if (!rows[0]) throw new HttpError(404, 'Post not found.');
    await query('DELETE FROM post_reads WHERE slug = $1', [rows[0].slug]);
    await query('DELETE FROM post_claps WHERE slug = $1', [rows[0].slug]);
    res.status(204).end();
  }));

  admin.use('/factory', factoryRouter({ ...factory, confirm: confirmPassword }));

  api.use('/admin', admin);
  api.use(lifeRouter());
  api.use(videosRouter());
  api.use(reactionsRouter(reactions));

  api.use((_req, _res, next) => next(new HttpError(404, 'Not found.')));

  // eslint-disable-next-line no-unused-vars
  api.use((err, _req, res, _next) => {
    const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
    if (status >= 500 && status !== 503) console.error(err);
    res.status(status).json({
      message:
        status === 500
          ? 'Something went wrong on the server.'
          : err.type === 'entity.parse.failed'
            ? 'The request body is not valid JSON.'
            : err.message,
    });
  });

  app.use('/api', api);
  return app;
}
