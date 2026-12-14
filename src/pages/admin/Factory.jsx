import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Spinner from '../../components/Spinner.jsx';
import { api } from '../../lib/api.js';
import MergePull from './MergePull.jsx';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';

const COLUMNS = ['Approval Required', 'Blocked', 'Testing', 'Review', 'In Progress', 'Planning', 'Ready', 'Backlog'];
const CHECKS = { SUCCESS: 'Checks passed', FAILURE: 'Checks failed', ERROR: 'Checks failed', PENDING: 'Checks running' };

const shortRepo = (repo) => repo.split('/')[1];

// A preview line reads better without Markdown's symbols.
const plain = (text) =>
  text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function CardRow({ card, note }) {
  return (
    <li>
      <Link to={`/admin/factory/card/${card.repo}/${card.number}`} className="block p-4 hover:bg-card">
        <p className="font-medium break-words">{card.title}</p>
        <p className="mt-1 font-mono text-xs text-muted">
          {[`${shortRepo(card.repo)} #${card.number}`, card.priority, card.risk && `${card.risk} risk`, card.status]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {note && card.lastComment && (
          <p className="mt-2 line-clamp-3 text-sm break-words text-muted">{plain(card.lastComment)}</p>
        )}
      </Link>
    </li>
  );
}

function List({ title, items, empty, children }) {
  return (
    <section className="mb-10">
      <h2 className="label mb-3">
        {title} ({items.length})
      </h2>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">{items.map(children)}</ul>
      )}
    </section>
  );
}

function Project({ project }) {
  const [column, setColumn] = useState('All');
  const columns = COLUMNS.filter((c) => project.counts[c]);
  const shown = column === 'All' ? project.cards : project.cards.filter((c) => c.status === column);

  return (
    <details className="mb-4 rounded-2xl border border-line p-4">
      <summary className="cursor-pointer">
        <span className="font-display text-xl font-bold">{project.name}</span>
        <span className="ml-3 font-mono text-xs text-muted">{project.cards.length} open</span>
      </summary>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {['P1', 'P2', 'P3']
          .filter((p) => project.priorities[p])
          .map((p) => {
            const { done, total } = project.priorities[p];
            return (
              <div key={p} className="min-w-32 flex-1">
                <dt className="label">
                  {p}: {done} of {total} done
                </dt>
                <dd>
                  <div
                    role="progressbar"
                    aria-label={`${p} cards done`}
                    aria-valuenow={done}
                    aria-valuemax={total}
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
                  >
                    <div className="h-full bg-signal" style={{ width: `${(done / total) * 100}%` }} />
                  </div>
                </dd>
              </div>
            );
          })}
      </dl>
      <div role="group" aria-label={`Filter ${project.name} by column`} className="mt-4 flex flex-wrap gap-2">
        {['All', ...columns].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={column === c}
            onClick={() => setColumn(c)}
            className={`min-h-9 rounded-full border px-3 font-mono text-xs ${column === c ? 'border-fg bg-fg text-bg' : 'border-line text-muted'}`}
          >
            {c}
            {c !== 'All' && ` ${project.counts[c]}`}
          </button>
        ))}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {shown.map((card) => (
          <CardRow key={`${card.repo}#${card.number}`} card={card} />
        ))}
      </ul>
    </details>
  );
}

export default function Factory() {
  useDocumentTitle('Factory');
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    api('/admin/factory/overview', { auth: true, signal: ctrl.signal })
      .then((data) => setState({ status: 'ready', data }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', message: err.message });
      });
    return () => ctrl.abort();
  }, []);

  const { status, data, message } = state;
  const [merged, setMerged] = useState('');

  const drop = (pull) => {
    setState((s) => ({ ...s, data: { ...s.data, pulls: s.data.pulls.filter((p) => p !== pull) } }));
    setMerged(`Merged ${shortRepo(pull.repo)} #${pull.number}.`);
  };

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <div className="mt-6 mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-bold">Factory</h1>
        <Link to="/admin" className="link-line text-sm">
          Posts
        </Link>
      </div>

      {status === 'loading' && <Spinner />}
      {status === 'error' && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {message}
        </p>
      )}
      {status === 'ready' && !data.configured && (
        <p className="rounded-2xl border border-dashed border-line p-6 text-muted">
          Not connected. Set GITHUB_TOKEN, FACTORY_BOARD_OWNER, FACTORY_BOARD_NUMBER and FACTORY_REPOS in Vercel, then redeploy.
        </p>
      )}
      {status === 'ready' && data.configured && (
        <>
          <List title="Waiting for your approval" items={data.needsYou} empty="Nothing to approve.">
            {(card) => <CardRow key={`${card.repo}#${card.number}`} card={card} note />}
          </List>
          <List title="Blocked" items={data.blocked} empty="Nothing is blocked.">
            {(card) => <CardRow key={`${card.repo}#${card.number}`} card={card} note />}
          </List>
          {merged && (
            <p role="status" className="mb-3 text-sm text-muted">
              {merged}
            </p>
          )}
          <List title="Open pull requests" items={data.pulls} empty="No open pull requests.">
            {(pull) => (
              <li key={`${pull.repo}#${pull.number}`}>
                <a href={pull.url} target="_blank" rel="noopener noreferrer" className="block p-4 hover:bg-card">
                  <p className="font-medium break-words">{pull.title}</p>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {[
                      `${shortRepo(pull.repo)} #${pull.number}`,
                      pull.draft && 'Draft',
                      pull.fork && 'From a fork',
                      CHECKS[pull.checks] || 'No checks',
                      pull.mergeable === 'CONFLICTING' && 'Has conflicts',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </a>
                <MergePull repo={pull.repo} number={pull.number} onMerged={() => drop(pull)} />
              </li>
            )}
          </List>
          <h2 className="label mb-3">Projects</h2>
          {data.projects.map((project) => (
            <Project key={project.name} project={project} />
          ))}
        </>
      )}
    </div>
  );
}
