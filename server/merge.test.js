import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { createLimiter } from './limiter.js';
import { readConfig } from './factory/config.js';
import { HttpError } from './validate.js';
import { memoryStore, serve } from './test-helpers.js';

const config = readConfig({
  GITHUB_TOKEN: 't',
  FACTORY_BOARD_OWNER: 'me',
  FACTORY_BOARD_NUMBER: '2',
  FACTORY_REPOS: 'me/app',
});
const HEAD = 'abcdef1234567890abcdef1234567890abcdef12';

const actionsRun = (conclusion = 'SUCCESS', status = 'COMPLETED') => ({
  __typename: 'CheckRun', name: 'check', status, conclusion, checkSuite: { app: { slug: 'github-actions' } },
});
const scanner = { ...actionsRun(), name: 'scan', checkSuite: { app: { slug: 'gitguardian' } } };
const said = (body, login = 'me') => ({ author: { login }, body });

function pull({ checks = [actionsRun()], comments = [], ...rest } = {}) {
  return {
    id: 'PR_1', number: 7, title: 'A change', url: 'u', state: 'OPEN', isDraft: false, mergeable: 'MERGEABLE',
    headRefOid: HEAD, headRefName: 'feat', baseRefName: 'main', isCrossRepository: false,
    comments: { nodes: comments },
    commits: { nodes: [{ commit: { statusCheckRollup: checks.length ? { contexts: { nodes: checks } } : null } }] },
    ...rest,
  };
}

async function setup(t, pr, { behindBy = 0, refuse = false } = {}) {
  const merged = [];
  const graphql = async (query, variables) => {
    if (query.includes('query Pull')) return { repository: { defaultBranchRef: { name: 'main' }, pullRequest: pr } };
    if (query.includes('query Behind')) return { repository: { ref: { compare: { behindBy } } } };
    if (refuse) throw new HttpError(502, 'GitHub could not answer that request.');
    merged.push(variables);
    return {};
  };
  const login = async ({ password }) => {
    if (password !== 'right') throw new HttpError(401, 'no');
    return { id: 1 };
  };
  const app = createApp({
    login,
    attempts: createLimiter(memoryStore()),
    requireAuth: (req, _res, next) => {
      req.user = { id: 1, email: 'a@b.c' };
      next();
    },
    factory: { config, graphql },
  });
  const call = await serve(t, app);
  return {
    merged,
    look: (repo = 'me/app') => call(`/api/admin/factory/pulls/${repo}/7`),
    merge: (body = {}) => call('/api/admin/factory/pulls/me/app/7/merge', { method: 'POST', body: { head: HEAD, password: 'right', ...body } }),
  };
}

test('a green pull request is squash-merged at the head the owner saw', async (t) => {
  const { look, merge, merged } = await setup(t, pull());
  const seen = (await look()).body.pull;
  assert.equal(seen.blocker, null);
  assert.equal(seen.head, HEAD);
  assert.equal((await merge()).status, 200);
  assert.deepEqual(merged, [{ pull: 'PR_1', head: HEAD }]);
});

test('logged-out callers and unlisted repositories are refused', async (t) => {
  const open = await serve(t, createApp({ factory: { config, graphql: async () => assert.fail() } }));
  assert.equal((await open('/api/admin/factory/pulls/me/app/7/merge', { method: 'POST', body: {} })).status, 401);
  const { look } = await setup(t, pull());
  assert.equal((await look('me/other')).status, 404);
});

test('the password is asked for and checked', async (t) => {
  const { merge, merged } = await setup(t, pull());
  assert.equal((await merge({ password: '' })).status, 403);
  assert.equal((await merge({ password: 'wrong' })).status, 403);
  assert.equal(merged.length, 0);
});

test('a head that moved is refused', async (t) => {
  const { merge, merged } = await setup(t, pull());
  assert.equal((await merge({ head: 'f'.repeat(40) })).status, 409);
  assert.equal(merged.length, 0);
});

test('unfit pull requests are refused with the reason', async (t) => {
  const cases = [
    [{ state: 'MERGED' }, /not open/],
    [{ isDraft: true }, /draft/],
    [{ isCrossRepository: true }, /fork/],
    [{ mergeable: 'CONFLICTING' }, /conflicts/],
    [{ mergeable: 'UNKNOWN' }, /still checking/],
    [{ baseRefName: 'other' }, /main branch/],
    [{ checks: [actionsRun('FAILURE')] }, /failed/],
    [{ checks: [actionsRun(null, 'IN_PROGRESS')] }, /still running/],
    [{ checks: [] }, /No CI/],
    [{ checks: [scanner] }, /No CI/],
  ];
  for (const [change, reason] of cases) {
    const { merge, merged } = await setup(t, pull(change));
    const res = await merge();
    assert.equal(res.status, 409, JSON.stringify(change));
    assert.match(res.body.message, reason);
    assert.equal(merged.length, 0);
  }
});

test('local CI counts when the owner account recorded it at this head', async (t) => {
  const ok = [
    'CI: `ci/run.ps1` passed at abcdef1 (contains current `main`).',
    '**Agent: DevOps** Local CI passed (`ci/run.ps1`, GitHub Actions off) at `abcdef1234567890`.',
  ];
  for (const body of ok) {
    const { merge } = await setup(t, pull({ checks: [scanner], comments: [said(body)] }));
    assert.equal((await merge()).status, 200, body);
  }
  const bad = [
    said('CI: `ci/run.ps1` passed at 1234567.'),
    said('`ci/run.ps1` has not passed at abcdef1.'),
    said('`ci/run.ps1` failed at abcdef1, though lint passed.'),
    said('`ci/run.ps1` ran at abcdef1.\nTests passed.'),
    said('`ci/run.ps1` passed at abcdef1.', 'someone-else'),
  ];
  for (const comment of bad) {
    const { merge } = await setup(t, pull({ checks: [], comments: [comment] }));
    assert.equal((await merge()).status, 409, comment.body);
  }
  const behind = await setup(t, pull({ checks: [], comments: [said(ok[0])] }), { behindBy: 2 });
  assert.match((await behind.merge()).body.message, /behind/);
});

test('a refusal from GitHub says where to look', async (t) => {
  const { merge } = await setup(t, pull(), { refuse: true });
  const res = await merge();
  assert.equal(res.status, 502);
  assert.match(res.body.message, /pull request/);
});
