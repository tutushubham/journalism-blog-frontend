import { HttpError } from '../validate.js';

const FIELD = '{ ... on ProjectV2ItemFieldSingleSelectValue { name } }';
const FIELDS = `
  status: fieldValueByName(name: "Status") ${FIELD}
  project: fieldValueByName(name: "Project") ${FIELD}
  priority: fieldValueByName(name: "Priority") ${FIELD}
  risk: fieldValueByName(name: "Risk") ${FIELD}
  approval: fieldValueByName(name: "Approval") ${FIELD}`;

const ITEMS = `query Items($owner: String!, $number: Int!, $cursor: String) {
  user(login: $owner) { projectV2(number: $number) { items(first: 100, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes { ${FIELDS}
      content { ... on Issue {
        number title url state updatedAt repository { nameWithOwner }
        comments(last: 1) { nodes { body createdAt } }
      } }
    }
  } } }
}`;

const CARD = `query Card($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) { issue(number: $number) {
    id number title url body state repository { nameWithOwner }
    comments(last: 50) { nodes { author { login } body createdAt } }
    projectItems(first: 10) { nodes {
      id
      board: project {
        id number
        field(name: "Status") { ... on ProjectV2SingleSelectField { id options { id name } } }
      }
      ${FIELDS}
    } }
  } }
}`;

function pullsQuery(repos) {
  const params = repos.map((_, i) => `$o${i}: String!, $n${i}: String!`).join(', ');
  const parts = repos
    .map(
      (_, i) => `r${i}: repository(owner: $o${i}, name: $n${i}) {
        nameWithOwner
        pullRequests(states: OPEN, first: 30) { nodes {
          number title url isDraft mergeable headRefOid isCrossRepository updatedAt
          commits(last: 1) { nodes { commit { statusCheckRollup { state } } } }
        } }
      }`,
    )
    .join('\n');
  return `query Pulls(${params}) { ${parts} }`;
}

const fields = (node) => ({
  status: node.status?.name || null,
  project: node.project?.name || null,
  priority: node.priority?.name || null,
  risk: node.risk?.name || null,
  approval: node.approval?.name || null,
});

async function allCards(graphql, { owner, number, repos }) {
  const cards = [];
  let cursor = null;
  do {
    const data = await graphql(ITEMS, { owner, number, cursor });
    const items = data?.user?.projectV2?.items;
    if (!items) throw new HttpError(502, 'GitHub did not return the board.');
    for (const node of items.nodes) {
      const issue = node.content;
      // Drafts and pull requests have no repository here; other repositories stay hidden.
      const repo = issue?.repository?.nameWithOwner;
      if (!repo || !repos.has(repo)) continue;
      const values = fields(node);
      cards.push({
        ...values,
        // A closed issue is finished, whatever column it was left in.
        status: issue.state === 'CLOSED' ? 'Done' : values.status || 'Backlog',
        repo,
        number: issue.number,
        title: issue.title,
        url: issue.url,
        updatedAt: issue.updatedAt,
        lastComment: issue.comments?.nodes?.[0]?.body || '',
      });
    }
    cursor = items.pageInfo.hasNextPage ? items.pageInfo.endCursor : null;
  } while (cursor);
  return cards;
}

async function openPulls(graphql, { repos }) {
  const list = [...repos];
  const variables = {};
  list.forEach((full, i) => {
    [variables[`o${i}`], variables[`n${i}`]] = full.split('/');
  });
  const data = await graphql(pullsQuery(list), variables);
  return list
    .flatMap((_, i) => {
      const repo = data?.[`r${i}`];
      return (repo?.pullRequests.nodes || []).map((p) => ({
        repo: repo.nameWithOwner,
        number: p.number,
        title: p.title,
        url: p.url,
        draft: p.isDraft,
        fork: p.isCrossRepository,
        mergeable: p.mergeable,
        head: p.headRefOid,
        checks: p.commits.nodes[0]?.commit.statusCheckRollup?.state || null,
        updatedAt: p.updatedAt,
      }));
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

const priorityRank = (card) => card.priority || 'P9';
const byPriority = (a, b) => priorityRank(a).localeCompare(priorityRank(b)) || a.number - b.number;

function byProject(cards) {
  const projects = new Map();
  for (const card of cards) {
    const name = card.project || 'No project';
    if (!projects.has(name)) projects.set(name, { name, counts: {}, priorities: {}, cards: [] });
    const project = projects.get(name);
    project.counts[card.status] = (project.counts[card.status] || 0) + 1;
    if (card.priority) {
      const p = (project.priorities[card.priority] ||= { done: 0, total: 0 });
      p.total += 1;
      if (card.status === 'Done') p.done += 1;
    }
    if (card.status !== 'Done') project.cards.push(card);
  }
  for (const project of projects.values()) project.cards.sort(byPriority);
  return [...projects.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function loadOverview(graphql, config) {
  const [cards, pulls] = await Promise.all([allCards(graphql, config), openPulls(graphql, config)]);
  const inStatus = (status) => cards.filter((c) => c.status === status).sort(byPriority);
  const shipped = cards
    .filter((c) => c.status === 'Done')
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    .slice(0, 6);
  return {
    shipped,
    needsYou: inStatus('Approval Required'),
    blocked: inStatus('Blocked'),
    pulls,
    projects: byProject(cards),
  };
}

// The card as the page shows it, and the ids an action needs.
export async function readCard(graphql, config, repo, number) {
  const missing = new HttpError(404, 'Card not found.');
  if (!config.repos.has(repo) || !Number.isInteger(number) || number < 1) throw missing;
  const [owner, name] = repo.split('/');
  const data = await graphql(CARD, { owner, name, number });
  const issue = data?.repository?.issue;
  const item = issue?.projectItems.nodes.find((n) => n.board.number === config.number);
  if (!item) throw missing;
  const values = fields(item);
  const statusField = item.board.field;
  const options = statusField?.options || [];
  const card = {
    ...values,
    status: issue.state === 'CLOSED' ? 'Done' : values.status || 'Backlog',
    // Done is not offered: closing the issue is what finishes a card.
    columns: options.map((o) => o.name).filter((n) => n !== 'Done'),
    repo,
    number: issue.number,
    title: issue.title,
    url: issue.url,
    body: issue.body,
    comments: issue.comments.nodes.map((c) => ({
      author: c.author?.login || 'unknown',
      body: c.body,
      createdAt: c.createdAt,
    })),
  };
  return { card, ids: { issue: issue.id, item: item.id, project: item.board.id, field: statusField?.id, options } };
}
