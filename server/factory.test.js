import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { readConfig } from './factory/config.js';
import { createGraphql } from './factory/github.js';
import { serve } from './test-helpers.js';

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
    projectItems: { nodes: [{ project: { number: 2 }, status: { name: 'Ready' } }] },
  };
  const ok = await app(t, { graphql: fakeGraphql([[]], card) });
  const shown = await ok('/api/admin/factory/cards/me/app/1');
  assert.equal(shown.status, 200);
  assert.equal(shown.body.card.status, 'Ready');
  assert.equal(shown.body.card.comments[0].body, 'hi');
  assert.equal((await ok('/api/admin/factory/cards/me/other/1')).status, 404);

  const offBoard = { ...card, projectItems: { nodes: [{ project: { number: 9 } }] } };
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
