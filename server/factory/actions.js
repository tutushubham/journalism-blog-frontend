import { readCard } from './board.js';
import { HttpError } from '../validate.js';

const MAX_TEXT = 5000;
const WAITING = 'Approval Required';
// Moving a high-risk card here starts no work, so it needs no password.
const PARKED = ['Backlog', 'Blocked', WAITING];

const ADD_COMMENT = `mutation AddComment($subject: ID!, $body: String!) {
  addComment(input: { subjectId: $subject, body: $body }) { clientMutationId }
}`;

const SET_STATUS = `mutation SetStatus($project: ID!, $item: ID!, $field: ID!, $option: String!) {
  updateProjectV2ItemFieldValue(input: {
    projectId: $project, itemId: $item, fieldId: $field, value: { singleSelectOptionId: $option }
  }) { clientMutationId }
}`;

function text(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' || value.length > MAX_TEXT) {
    throw new HttpError(400, `Send text of at most ${MAX_TEXT} characters.`);
  }
  return value.trim();
}

// What each action writes: the comment, and the column it moves the card to.
function plan(card, { action, note, to, from }) {
  const words = text(note);
  const stale = new HttpError(409, 'This card changed since you opened it. Reload and look again.');
  if (action === 'comment') {
    if (!words) throw new HttpError(400, 'Write something first.');
    // The factory reads "**Owner** Approved." as consent, which only Approve may write.
    if (/^approved/i.test(words)) throw new HttpError(400, 'To approve, use the Approve button.');
    return { body: `**Owner** ${words}` };
  }
  if (action === 'approve' || action === 'reject') {
    if (card.status !== WAITING) throw stale;
    if (action === 'approve') return { body: `**Owner** Approved.${words && ` ${words}`}`, column: 'Ready' };
    if (!words) throw new HttpError(400, 'Give a reason for rejecting.');
    return { body: `**Owner** Rejected: ${words}`, column: 'Blocked' };
  }
  if (action === 'move') {
    if (card.status !== from || card.status === 'Done') throw stale;
    if (!card.columns.includes(to)) throw new HttpError(400, 'A card cannot be moved there.');
    return { column: to };
  }
  throw new HttpError(400, 'Unknown action.');
}

// A retry finds its own comment; one from before the factory last wrote does not count.
function alreadySaid(card, owner, body) {
  const lastAgent = card.comments.findLastIndex((c) => c.body.startsWith('**Agent:'));
  return card.comments.slice(lastAgent + 1).some((c) => c.author.toLowerCase() === owner.toLowerCase() && c.body === body);
}

export async function actOnCard(graphql, config, repo, number, request, confirm) {
  const { card, ids } = await readCard(graphql, config, repo, number);
  const { body, column } = plan(card, request);

  if (column && card.risk === 'high' && !PARKED.includes(column)) {
    await confirm(request.password);
  }

  const option = column && ids.options.find((o) => o.name === column);
  if (column && !option) throw new HttpError(502, `The board has no ${column} column.`);

  if (body && !(column && alreadySaid(card, config.owner, body))) {
    await graphql(ADD_COMMENT, { subject: ids.issue, body });
  }
  if (column) {
    try {
      await graphql(SET_STATUS, { project: ids.project, item: ids.item, field: ids.field, option: option.id });
    } catch (err) {
      if (!body) throw err;
      throw new HttpError(502, 'The comment was posted, but the card was not moved. Try again.');
    }
  }
  return (await readCard(graphql, config, repo, number)).card;
}
