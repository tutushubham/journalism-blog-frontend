import crypto from 'node:crypto';
import express from 'express';
import { query } from './db.js';
import { HttpError } from './validate.js';
import { optionalAuth } from './auth.js';
import { staticPosts } from '../src/content/posts.js';

// Each reader's browser keeps a random id and sends it in this header. The server stores only a
// hash of it, never an IP address or anything else about the reader.
export const READER_HEADER = 'x-reader-id';
const READER_ID = /^[A-Za-z0-9-]{16,64}$/;

// Link previews, crawlers and scripts do not count as readers.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|httpclient|okhttp|axios|node-fetch/i;

export function isBot(userAgent) {
  return !userAgent || BOT.test(userAgent);
}

export function readerKey(id) {
  if (typeof id !== 'string' || !READER_ID.test(id)) return null;
  return crypto.createHash('sha256').update(id).digest('hex');
}

const staticSlugs = new Set(staticPosts.map((p) => p.slug));

// Readers can count and clap only on posts that are live, or on the posts kept in the site's code.
async function livePostExists(slug) {
  if (staticSlugs.has(slug)) return true;
  const { rows } = await query(
    'SELECT 1 FROM posts WHERE slug = $1 AND published = true AND published_at <= now()',
    [slug],
  );
  return rows.length > 0;
}

export function postgresReactions() {
  return {
    async stats(slug, reader) {
      const { rows } = await query(
        `SELECT
           (SELECT COUNT(*)::int FROM post_reads WHERE slug = $1) AS views,
           (SELECT COUNT(*)::int FROM post_claps WHERE slug = $1) AS claps,
           EXISTS (SELECT 1 FROM post_claps WHERE slug = $1 AND reader = $2) AS clapped`,
        [slug, reader],
      );
      return rows[0];
    },
    async addRead(slug, reader) {
      await query('INSERT INTO post_reads (slug, reader) VALUES ($1, $2) ON CONFLICT DO NOTHING', [slug, reader]);
    },
    async setClap(slug, reader, clapped) {
      if (clapped) {
        await query('INSERT INTO post_claps (slug, reader) VALUES ($1, $2) ON CONFLICT DO NOTHING', [slug, reader]);
      } else {
        await query('DELETE FROM post_claps WHERE slug = $1 AND reader = $2', [slug, reader]);
      }
    },
  };
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Unique views (one per browser, counted after about 10 seconds on the page) and claps
// (one per reader, can be taken back). Both are shown on each article.
// Preview links share the live database, so they show the numbers but never change them.
export function reactionsRouter({
  store = postgresReactions(),
  postExists = livePostExists,
  auth = optionalAuth,
  record = process.env.VERCEL_ENV !== 'preview',
} = {}) {
  const router = express.Router();

  async function load(req) {
    const { slug } = req.params;
    if (!(await postExists(slug))) throw new HttpError(404, 'Post not found.');
    return { slug, reader: readerKey(req.get(READER_HEADER)) };
  }

  function needReader(reader) {
    if (!reader) throw new HttpError(400, 'Reader id is missing.');
  }

  router.get('/posts/:slug/reactions', wrap(async (req, res) => {
    const { slug, reader } = await load(req);
    res.json(await store.stats(slug, reader));
  }));

  // The page calls this once the reader has had the article open for about 10 seconds.
  router.post('/posts/:slug/read', auth, wrap(async (req, res) => {
    const { slug, reader } = await load(req);
    needReader(reader);
    // The owner's own visits and bots are not counted.
    if (record && !req.user && !isBot(req.get('user-agent'))) await store.addRead(slug, reader);
    res.json(await store.stats(slug, reader));
  }));

  router.put('/posts/:slug/clap', wrap(async (req, res) => {
    const { slug, reader } = await load(req);
    needReader(reader);
    if (typeof req.body?.clapped !== 'boolean') throw new HttpError(400, 'Send clapped as true or false.');
    if (isBot(req.get('user-agent'))) throw new HttpError(403, 'Claps come from readers only.');
    if (!record) throw new HttpError(403, 'Claps are turned off on preview links.');
    await store.setClap(slug, reader, req.body.clapped);
    res.json(await store.stats(slug, reader));
  }));

  return router;
}
