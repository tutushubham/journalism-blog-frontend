import { HttpError } from '../validate.js';

const PULL = `query Pull($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    defaultBranchRef { name }
    pullRequest(number: $number) {
      id number title url state isDraft mergeable headRefOid headRefName baseRefName isCrossRepository
      comments(last: 50) { nodes { author { login } body } }
      commits(last: 1) { nodes { commit { statusCheckRollup { contexts(first: 100) { nodes {
        __typename
        ... on CheckRun { name status conclusion checkSuite { app { slug } } }
        ... on StatusContext { context state }
      } } } } } }
    }
  }
}`;

const BEHIND = `query Behind($owner: String!, $name: String!, $base: String!, $head: String!) {
  repository(owner: $owner, name: $name) { ref(qualifiedName: $base) { compare(headRef: $head) { behindBy } } }
}`;

const MERGE = `mutation Merge($pull: ID!, $head: GitObjectID!) {
  mergePullRequest(input: { pullRequestId: $pull, expectedHeadOid: $head, mergeMethod: SQUASH }) { clientMutationId }
}`;

const PASSING = ['SUCCESS', 'NEUTRAL', 'SKIPPED'];

const outcome = (check) => {
  if (check.__typename === 'CheckRun') {
    if (check.status !== 'COMPLETED') return 'pending';
    return PASSING.includes(check.conclusion) ? 'passed' : 'failed';
  }
  if (check.state === 'SUCCESS') return 'passed';
  return check.state === 'PENDING' || check.state === 'EXPECTED' ? 'pending' : 'failed';
};

// While GitHub Actions is off the factory records CI as a comment. It counts only from the
// owner's account, and only when one line names the script, says it passed and gives this head.
function localPass(pr, owner) {
  return pr.comments.nodes.some(
    (c) =>
      c.author?.login.toLowerCase() === owner.toLowerCase() &&
      c.body.split('\n').some(
        (line) =>
          line.includes('ci/run.ps1') &&
          /\bpassed\b/i.test(line) &&
          !/\b(not|never|fail\w*)\b[^.(]*\bpassed\b|\bfail(ed|s|ure)\b/i.test(line) &&
          (line.match(/\b[0-9a-f]{7,40}\b/g) || []).some((sha) => pr.headRefOid.startsWith(sha)),
      ),
  );
}

async function read(graphql, config, repo, number) {
  const missing = new HttpError(404, 'Pull request not found.');
  if (!config.repos.has(repo) || !Number.isInteger(number) || number < 1) throw missing;
  const [owner, name] = repo.split('/');
  const data = await graphql(PULL, { owner, name, number });
  const pr = data?.repository?.pullRequest;
  if (!pr) throw missing;
  return { pr, owner, name, main: data.repository.defaultBranchRef?.name };
}

// Why this may not be merged, or how CI is known to have passed.
async function judge(graphql, config, { pr, owner, name, main }) {
  const no = (blocker) => ({ blocker, ci: null });
  if (pr.state !== 'OPEN') return no('This pull request is not open.');
  if (pr.isDraft) return no('This is still a draft.');
  if (pr.isCrossRepository) return no('It comes from a fork. Merge it on GitHub.');
  if (pr.baseRefName !== main) return no('It does not target the main branch.');
  if (pr.mergeable === 'CONFLICTING') return no('It has conflicts.');
  if (pr.mergeable !== 'MERGEABLE') return no('GitHub is still checking whether it can be merged. Try again shortly.');

  const checks = pr.commits.nodes[0]?.commit.statusCheckRollup?.contexts.nodes || [];
  if (checks.some((c) => outcome(c) === 'failed')) return no('A check failed.');
  if (checks.some((c) => outcome(c) === 'pending')) return no('A check is still running.');
  // A secret scanner passing is not CI, so only an Actions run counts from GitHub's side.
  if (checks.some((c) => c.checkSuite?.app?.slug === 'github-actions' && c.conclusion === 'SUCCESS')) {
    return { blocker: null, ci: 'GitHub Actions passed' };
  }
  if (!localPass(pr, config.owner)) return no('No CI result is recorded for this version.');
  const compared = await graphql(BEHIND, { owner, name, base: `refs/heads/${pr.baseRefName}`, head: pr.headRefName });
  if (compared?.repository?.ref?.compare?.behindBy !== 0) {
    return no('The branch is behind main, so its local CI result is out of date.');
  }
  return { blocker: null, ci: 'Local CI passed, recorded in a comment' };
}

export async function lookAtPull(graphql, config, repo, number) {
  const found = await read(graphql, config, repo, number);
  const { pr } = found;
  return { repo, number: pr.number, title: pr.title, url: pr.url, head: pr.headRefOid, ...(await judge(graphql, config, found)) };
}

export async function mergePull(graphql, config, repo, number, { head, password } = {}, confirm) {
  const found = await read(graphql, config, repo, number);
  if (head !== found.pr.headRefOid) {
    throw new HttpError(409, 'New commits arrived since you looked. Look again before merging.');
  }
  const { blocker } = await judge(graphql, config, found);
  if (blocker) throw new HttpError(409, blocker);
  await confirm(password);
  try {
    await graphql(MERGE, { pull: found.pr.id, head });
  } catch {
    throw new HttpError(502, 'GitHub did not complete the merge. Open the pull request to see its state.');
  }
}
