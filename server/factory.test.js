import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { readConfig } from './factory/config.js';
import { createGraphql } from './factory/github.js';
import { memoryStore, serve } from './test-helpers.js';
import { createLimiter } from './limiter.js';
import { HttpError } from './validate.js';

const env = {
  GITHUB_TOKEN: 'secret-token',
  FACTORY_BOARD_OWNER: 'me',
  FACTORY_BOARD_NUMBER: '2',
  FACTORY_REPOS: 'me/app, me/factory',
};
const allow = (req, _res, next) => next();

function item(number, { repo = 'me/app', status = 'Ready', state = 'OPEN', priority = 'P1', board = 2 } = {}) {
  const value = (name) => (name ? { name } : null);
  return {
    status: value(status),
    project: value('app'),
    priority: value(priority),
    risk: value('low'),
    approval: value('no'),
    boardNumber: board,
    content: {
      number,
      title: `Card ${number}`,
      url: `https://github.com/${repo}/issues/${number}`,
      state,
      updatedAt: '2026-12-13T00:00:00Z',
      repository: { nameWithOwner: repo },
      comments: { nodes: [{ body: `note ${number}`, createdAt: '2026-12-13T00:00:00Z' }] },
    },
  };
}

// Answers the three queries the board module sends.
function fakeGraphql(pages, card) {
  return async (query, variables) => {
    if (query.includes('query Items')) {
      const i = variables.cursor ? Number(variables.cursor) : 0;
      return {
        user: {
          projectV2: {
            items: {
              pageInfo: { hasNextPage: i < pages.length - 1, endCursor: String(i + 1) },
              nodes: pages[i],
            },
          },
        },
      };
    }
    if (query.includes('query Pulls')) {
      return {
        r0: {
          nameWithOwner: 'me/app',
          pullRequests: {
            nodes: [{
              number: 7, title: 'A change', url: 'u', isDraft: false, mergeable: 'MERGEABLE',
              headRefOid: 'abc', isCrossRepository: false, updatedAt: '2026-12-13T00:00:00Z',
              commits: { nodes: [{ commit: { statusCheckRollup: { state: 'SUCCESS' } } }] },
            }],
          },
        },
        r1: { nameWithOwner: 'me/factory', pullRequests: { nodes: [] } },
      };
    }
    return { repository: { issue: card } };
  };
}

function app(t, { graphql, config = readConfig(env), requireAuth = allow } = {}) {
  return serve(t, createApp({ requireAuth, factory: { config, graphql } }));
}

test('settings are all or nothing', () => {
  assert.equal(readConfig({}), null);
  assert.equal(readConfig({ ...env, GITHUB_TOKEN: '' }), null);
  assert.deepEqual([...readConfig(env).repos], ['me/app', 'me/factory']);
});

test('logged-out callers are refused', async (t) => {
  const call = await serve(t, createApp({ factory: { config: readConfig(env), graphql: fakeGraphql([[]]) } }));
  assert.equal((await call('/api/admin/factory/overview')).status, 401);
  assert.equal((await call('/api/admin/factory/cards/me/app/1')).status, 401);
});

test('without settings the page is told it is not connected', async (t) => {
  const call = await app(t, { config: null });
  assert.deepEqual((await call('/api/admin/factory/overview')).body, { configured: false });
});

test('the overview pages the board, filters repositories and sorts cards', async (t) => {
  const graphql = fakeGraphql([
    [item(1, { status: 'Approval Required' }), item(2, { status: 'Blocked' })],
    [item(3), item(4, { status: 'Done' }), item(5, { state: 'CLOSED' }), item(6, { repo: 'me/private-other' })],
  ]);
  const call = await app(t, { graphql });
  const { status, body } = await call('/api/admin/factory/overview');
  assert.equal(status, 200);
  assert.deepEqual(body.needsYou.map((c) => [c.number, c.lastComment]), [[1, 'note 1']]);
  assert.deepEqual(body.projects[0].shipped.map((c) => c.number).sort(), [4, 5]);
  assert.deepEqual(body.projects[0].repos, ['me/app']);
  assert.deepEqual(body.blocked.map((c) => c.number), [2]);
  assert.deepEqual(body.pulls.map((p) => [p.repo, p.number, p.checks, p.head]), [['me/app', 7, 'SUCCESS', 'abc']]);
  const [project] = body.projects;
  assert.deepEqual(project.counts, { 'Approval Required': 1, Blocked: 1, Ready: 1, Done: 2 });
  assert.deepEqual(project.priorities, { P1: { done: 2, total: 5 } });
  assert.deepEqual(project.cards.map((c) => c.number), [1, 2, 3]);
  assert.ok(!JSON.stringify(body).includes('private-other'));
});

test('a card is shown only from a listed repository and the board', async (t) => {
  const card = {
    number: 1, title: 'Card 1', url: 'u', body: 'text', state: 'OPEN',
    repository: { nameWithOwner: 'me/app' },
    comments: { nodes: [{ author: { login: 'me' }, body: 'hi', createdAt: 'x' }] },
    projectItems: { nodes: [{ board: { number: 2 }, status: { name: 'Ready' } }] },
  };
  const ok = await app(t, { graphql: fakeGraphql([[]], card) });
  const shown = await ok('/api/admin/factory/cards/me/app/1');
  assert.equal(shown.status, 200);
  assert.equal(shown.body.card.status, 'Ready');
  assert.equal(shown.body.card.comments[0].body, 'hi');
  assert.equal((await ok('/api/admin/factory/cards/me/other/1')).status, 404);

  const offBoard = { ...card, projectItems: { nodes: [{ board: { number: 9 } }] } };
  const call = await app(t, { graphql: fakeGraphql([[]], offBoard) });
  assert.equal((await call('/api/admin/factory/cards/me/app/1')).status, 404);
});

test('a GitHub failure is reported without the token', async (t) => {
  const logged = [];
  t.mock.method(console, 'error', (...args) => logged.push(args.join(' ')));
  const graphql = createGraphql('secret-token', async () => new Response('bad secret-token', { status: 401 }));
  const call = await app(t, { graphql });
  const res = await call('/api/admin/factory/overview');
  assert.equal(res.status, 502);
  assert.match(res.body.message, /GitHub/);
  assert.ok(!JSON.stringify(res.body).includes('secret-token'));
  assert.ok(!logged.join(' ').includes('secret-token'));
});

function actionCard({ status = 'Approval Required', risk = 'low', state = 'OPEN', comments = [] } = {}) {
  return {
    id: 'I1', number: 1, title: 'Card 1', url: 'u', body: 'text', state,
    repository: { nameWithOwner: 'me/app' },
    comments: { nodes: comments.map((body) => ({ author: { login: 'me' }, body, createdAt: 'x' })) },
    projectItems: {
      nodes: [{
        id: 'PI1',
        board: {
          id: 'P1', number: 2,
          field: { id: 'F1', options: ['Backlog', 'Ready', 'Blocked', 'Approval Required', 'Done'].map((name) => ({ id: `o-${name}`, name })) },
        },
        status: { name: status },
        risk: { name: risk },
      }],
    },
  };
}

// Keeps what the mutations change, so a second request sees the first one's effect.
function board(options = {}) {
  const card = actionCard(options);
  const writes = [];
  const graphql = async (query, variables) => {
    if (query.includes('mutation AddComment')) {
      writes.push(['comment', variables.body]);
      card.comments.nodes.push({ author: { login: 'me' }, body: variables.body, createdAt: 'x' });
      return {};
    }
    if (query.includes('mutation SetStatus')) {
      if (graphql.failMove) throw new Error('move failed');
      writes.push(['move', variables.option]);
      card.projectItems.nodes[0].status = { name: variables.option.slice(2) };
      return {};
    }
    return { repository: { issue: card } };
  };
  return { graphql, writes };
}

const PASSWORD = 'right password';
async function actions(t, options) {
  const fake = board(options);
  const attempts = createLimiter(memoryStore());
  const login = async ({ password }) => {
    if (password !== PASSWORD) throw new HttpError(401, 'no');
    return { id: 1 };
  };
  const requireAuth = (req, _res, next) => { req.user = { id: 1, email: 'me@example.com' }; next(); };
  const call = await serve(t, createApp({ requireAuth, attempts, login, factory: { config: readConfig(env), graphql: fake.graphql } }));
  const act = (body, repo = 'me/app') => call(`/api/admin/factory/cards/${repo}/1`, { method: 'POST', body });
  return { ...fake, act };
}

test('approve comments and moves to Ready', async (t) => {
  const { act, writes } = await actions(t);
  const res = await act({ action: 'approve', note: ' go ahead ' });
  assert.equal(res.status, 200);
  assert.equal(res.body.card.status, 'Ready');
  assert.deepEqual(res.body.card.columns, ['Backlog', 'Ready', 'Blocked', 'Approval Required']);
  assert.deepEqual(writes, [['comment', '**Owner** Approved. go ahead'], ['move', 'o-Ready']]);
  assert.equal((await act({ action: 'approve' })).status, 409);
});

test('reject needs a reason and moves to Blocked', async (t) => {
  const { act, writes } = await actions(t);
  assert.equal((await act({ action: 'reject', note: '  ' })).status, 400);
  assert.deepEqual(writes, []);
  assert.equal((await act({ action: 'reject', note: 'too big' })).status, 200);
  assert.deepEqual(writes, [['comment', '**Owner** Rejected: too big'], ['move', 'o-Blocked']]);
});

test('comment is marked as the owner and text is checked', async (t) => {
  const { act, writes } = await actions(t);
  assert.equal((await act({ action: 'comment', note: 'hello' })).status, 200);
  assert.equal((await act({ action: 'comment', note: '' })).status, 400);
  assert.equal((await act({ action: 'comment', note: 'x'.repeat(5001) })).status, 400);
  assert.equal((await act({ action: 'comment', note: { a: 1 } })).status, 400);
  assert.equal((await act({ action: 'merge' })).status, 400);
  assert.deepEqual(writes, [['comment', '**Owner** hello']]);
});

test('move refuses a stale column, Done and a closed card', async (t) => {
  const { act, writes } = await actions(t, { status: 'Backlog' });
  assert.equal((await act({ action: 'move', from: 'Ready', to: 'Blocked' })).status, 409);
  assert.equal((await act({ action: 'move', from: 'Backlog', to: 'Done' })).status, 400);
  assert.equal((await act({ action: 'move', from: 'Backlog', to: 'Nowhere' })).status, 400);
  assert.equal((await act({ action: 'move', from: 'Backlog', to: 'Ready' })).status, 200);
  assert.deepEqual(writes, [['move', 'o-Ready']]);
  const closed = await actions(t, { state: 'CLOSED', status: 'Ready' });
  assert.equal((await closed.act({ action: 'move', from: 'Done', to: 'Ready' })).status, 409);
});

test('a high-risk card needs the password to leave Approval Required', async (t) => {
  const { act, writes } = await actions(t, { risk: 'high' });
  assert.equal((await act({ action: 'approve' })).status, 403);
  assert.equal((await act({ action: 'move', from: 'Approval Required', to: 'Ready' })).status, 403);
  assert.equal((await act({ action: 'approve', password: 'wrong' })).status, 403);
  assert.deepEqual(writes, []);
  assert.equal((await act({ action: 'approve', password: PASSWORD })).status, 200);
});

test('password guesses are limited', async (t) => {
  const { act } = await actions(t, { risk: 'high' });
  for (let i = 0; i < 5; i += 1) assert.equal((await act({ action: 'approve', password: 'wrong' })).status, 403);
  assert.equal((await act({ action: 'approve', password: PASSWORD })).status, 429);
});

test('a retry after a failed move posts no second comment, a new request does', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { act, writes, graphql } = await actions(t);
  graphql.failMove = true;
  const failed = await act({ action: 'approve' });
  assert.equal(failed.status, 502);
  assert.match(failed.body.message, /comment was posted/);
  graphql.failMove = false;
  assert.equal((await act({ action: 'approve' })).status, 200);
  assert.deepEqual(writes, [['comment', '**Owner** Approved.'], ['move', 'o-Ready']]);

  const again = await actions(t, { comments: ['**Owner** Approved.', '**Agent: Director** Approval needed again.'] });
  await again.act({ action: 'approve' });
  assert.equal(again.writes[0][0], 'comment');
});

test('actions stay inside the listed repositories and need a login', async (t) => {
  const { act, writes } = await actions(t);
  assert.equal((await act({ action: 'comment', note: 'x' }, 'me/other')).status, 404);
  assert.deepEqual(writes, []);
  const call = await serve(t, createApp({ factory: { config: readConfig(env), graphql: board().graphql } }));
  assert.equal((await call('/api/admin/factory/cards/me/app/1', { method: 'POST', body: {} })).status, 401);
});

test('neither a comment nor a detour can approve a high-risk card without the password', async (t) => {
  const { act, writes } = await actions(t, { risk: 'high', status: 'Blocked' });
  assert.equal((await act({ action: 'comment', note: ' approved, go' })).status, 400);
  assert.equal((await act({ action: 'move', from: 'Blocked', to: 'Ready' })).status, 403);
  assert.deepEqual(writes, []);
  assert.equal((await act({ action: 'move', from: 'Blocked', to: 'Backlog' })).status, 200);
});
