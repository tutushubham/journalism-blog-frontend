import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { createLimiter } from './limiter.js';
import { TOKEN_TTL } from './auth.js';
import { HttpError } from './validate.js';
import { memoryStore, serve } from './test-helpers.js';

test('the sixth attempt is refused, even when they arrive together', async () => {
  const limiter = createLimiter(memoryStore());
  const results = await Promise.allSettled(Array.from({ length: 6 }, () => limiter.attempt('1.2.3.4')));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 5);
  assert.equal(results.find((r) => r.status === 'rejected').reason.status, 429);
  await limiter.attempt('5.6.7.8');
});

test('login counts wrong passwords and a success clears them', async (t) => {
  const login = async ({ password }) => {
    if (password !== 'right') throw new HttpError(401, 'no');
    return { id: 1, email: 'a@b.c', name: 'A' };
  };
  process.env.JWT_SECRET = 'x'.repeat(40);
  const app = createApp({ login, attempts: createLimiter(memoryStore()) });
  const call = await serve(t, app);
  const post = (password) => call('/api/auth/login', { method: 'POST', body: { password } });

  for (let i = 0; i < 4; i += 1) assert.equal((await post('wrong')).status, 401);
  assert.equal((await post('right')).status, 200);
  for (let i = 0; i < 5; i += 1) assert.equal((await post('wrong')).status, 401);
  assert.equal((await post('right')).status, 429);
});

test('sessions last one day', () => {
  assert.equal(TOKEN_TTL, '1d');
});
