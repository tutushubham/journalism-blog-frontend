import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { isBot, reactionsRouter, readerKey } from './reactions.js';
import { HttpError } from './validate.js';
import { serve } from './test-helpers.js';

function memoryReactions() {
  const reads = new Map();
  const claps = new Map();
  const set = (m, slug) => {
    if (!m.has(slug)) m.set(slug, new Set());
    return m.get(slug);
  };
  return {
    reads,
    async stats(slug, reader) {
      return { views: set(reads, slug).size, claps: set(claps, slug).size, clapped: set(claps, slug).has(reader) };
    },
    async addRead(slug, reader) {
      set(reads, slug).add(reader);
    },
    async setClap(slug, reader, on) {
      if (on) set(claps, slug).add(reader);
      else set(claps, slug).delete(reader);
    },
  };
}

const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1';
const A = '3f1c2d4e-0000-4a1b-9c2d-111111111111';
const B = '3f1c2d4e-0000-4a1b-9c2d-222222222222';

async function setup(t, { owner = false, record = true } = {}) {
  const store = memoryReactions();
  const app = express();
  app.use(express.json());
  app.use(reactionsRouter({
    store,
    postExists: async (slug) => slug === 'live-post',
    record,
    auth: (req, _res, next) => {
      req.user = owner ? { id: 1 } : null;
      next();
    },
  }));
  // eslint-disable-next-line no-unused-vars -- Express needs four arguments to see an error handler.
  app.use((err, _req, res, _next) => res.status(err instanceof HttpError ? err.status : 500).json({ message: err.message }));
  const call = await serve(t, app);
  const as = (reader, ua = BROWSER) => ({ 'X-Reader-Id': reader, 'User-Agent': ua });
  return { store, call, as };
}

test('a reader counts once per article however often they come back', async (t) => {
  const { call, as } = await setup(t);
  for (let i = 0; i < 3; i += 1) await call('/posts/live-post/read', { method: 'POST', headers: as(A) });
  const res = await call('/posts/live-post/read', { method: 'POST', headers: as(B) });
  assert.equal(res.status, 200);
  assert.equal(res.body.views, 2);
});

test('bots and the owner are not counted', async (t) => {
  const bot = await setup(t);
  await bot.call('/posts/live-post/read', { method: 'POST', headers: bot.as(A, 'Googlebot/2.1') });
  assert.equal((await bot.call('/posts/live-post/reactions')).body.views, 0);

  const owner = await setup(t, { owner: true });
  await owner.call('/posts/live-post/read', { method: 'POST', headers: owner.as(A) });
  assert.equal((await owner.call('/posts/live-post/reactions')).body.views, 0);
});

test('a reader claps once and can take it back', async (t) => {
  const { call, as } = await setup(t);
  await call('/posts/live-post/clap', { method: 'PUT', headers: as(A), body: { clapped: true } });
  let res = await call('/posts/live-post/clap', { method: 'PUT', headers: as(A), body: { clapped: true } });
  assert.deepEqual(res.body, { views: 0, claps: 1, clapped: true });

  res = await call('/posts/live-post/reactions', { headers: as(B) });
  assert.deepEqual(res.body, { views: 0, claps: 1, clapped: false });

  res = await call('/posts/live-post/clap', { method: 'PUT', headers: as(A), body: { clapped: false } });
  assert.deepEqual(res.body, { views: 0, claps: 0, clapped: false });
});

test('unknown posts, missing ids and bad input are refused', async (t) => {
  const { call, as } = await setup(t);
  assert.equal((await call('/posts/draft-post/reactions')).status, 404);
  assert.equal((await call('/posts/draft-post/read', { method: 'POST', headers: as(A) })).status, 404);
  assert.equal((await call('/posts/live-post/read', { method: 'POST', headers: as('short') })).status, 400);
  assert.equal((await call('/posts/live-post/clap', { method: 'PUT', headers: as(A), body: { clapped: 'yes' } })).status, 400);
  assert.equal((await call('/posts/live-post/clap', { method: 'PUT', headers: as(A, 'curl/8.0'), body: { clapped: true } })).status, 403);
});

test('only a hash of the reader id is stored', async (t) => {
  const { store, call, as } = await setup(t);
  await call('/posts/live-post/read', { method: 'POST', headers: as(A) });
  const [stored] = store.reads.get('live-post');
  assert.notEqual(stored, A);
  assert.equal(stored, readerKey(A));
  assert.match(stored, /^[0-9a-f]{64}$/);
});

test('bot check', () => {
  assert.equal(isBot(BROWSER), false);
  assert.equal(isBot(''), true);
  assert.equal(isBot('facebookexternalhit/1.1'), true);
});

test('preview links show numbers but never change them', async (t) => {
  const { call, as } = await setup(t, { record: false });
  await call('/posts/live-post/read', { method: 'POST', headers: as(A) });
  assert.equal((await call('/posts/live-post/reactions')).body.views, 0);
  const res = await call('/posts/live-post/clap', { method: 'PUT', headers: as(A), body: { clapped: true } });
  assert.equal(res.status, 403);
});
