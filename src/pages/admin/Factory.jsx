import { Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router';
import Spinner from '../../components/Spinner.jsx';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import MergePull from './MergePull.jsx';
import './factory.css';

const COLUMNS = ['Approval Required', 'Blocked', 'Testing', 'Review', 'In Progress', 'Planning', 'Ready', 'Backlog'];
const PROBLEMS = { FAILURE: 'checks failed', ERROR: 'checks failed', PENDING: 'checks running' };
const TABS = [
  ['move', 'Your move'],
  ['dock', 'Dock'],
  ['machines', 'Machines'],
];
const SEGMENTS = 20;

const shortRepo = (repo) => repo.split('/')[1];
const cardPath = (card) => `/admin/factory/card/${card.repo}/${card.number}`;
const percent = (done, total) => (total ? Math.round((done / total) * 100) : 0);

// A preview line reads better without Markdown's symbols.
const plain = (text) =>
  text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function CardRow({ card, note, status }) {
  return (
    <li className="border-b border-line last:border-b-0">
      <Link to={cardPath(card)} className="block px-4 py-3 hover:bg-signal/5">
        <p className="text-base font-medium break-words">{card.title}</p>
        <p className="mt-1 text-xs text-muted">
          {card.risk && (
            <span className={`mr-2 border px-1 uppercase ${card.risk === 'high' ? 'border-amber-400 text-amber-400' : 'border-line'}`}>
              {card.risk}
            </span>
          )}
          {[`${shortRepo(card.repo)} #${card.number}`, card.priority, status && card.status].filter(Boolean).join(' · ')}
        </p>
        {note && card.lastComment && <p className="mt-1 line-clamp-2 text-xs break-words text-muted">{plain(card.lastComment)}</p>}
      </Link>
    </li>
  );
}

function Tile({ title, count, tone = '', hazard, empty, children }) {
  return (
    <section className="border border-line bg-card">
      {hazard && <div aria-hidden="true" className="hazard" />}
      <h2 className={`flex justify-between gap-3 border-b border-line px-4 py-2.5 text-sm font-bold tracking-wider uppercase ${tone}`}>
        <span>{title}</span>
        {count !== undefined && <span>{count}</span>}
      </h2>
      {count === 0 ? <p className="px-4 py-3 text-xs text-muted">{empty}</p> : <ul>{children}</ul>}
    </section>
  );
}

function Stat({ value, label, tone = '' }) {
  return (
    <div className="border border-line bg-card p-2 sm:px-4 sm:py-3">
      <strong className={`block text-3xl leading-tight font-bold sm:text-4xl ${tone}`}>{value}</strong>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

function Machine({ project }) {
  const [column, setColumn] = useState('All');
  const total = Object.values(project.counts).reduce((a, b) => a + b, 0);
  const done = percent(project.counts.Done || 0, total);
  const columns = COLUMNS.filter((c) => project.counts[c]);
  const shown = column === 'All' ? project.cards : project.cards.filter((c) => c.status === column);

  return (
    <details className="border border-line bg-card open:col-span-full">
      <summary className="cursor-pointer list-none p-4 hover:bg-signal/5">
        <h3 className="truncate text-base font-bold">{project.name}</h3>
        <div
          role="progressbar"
          aria-label={`${project.name} cards done`}
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3 flex gap-0.5"
        >
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <i key={i} className={`h-5 flex-1 ${i < Math.round((done / 100) * SEGMENTS) ? 'bg-signal' : 'bg-line/60'}`} />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          {done}% done · {project.cards.length} open
        </p>
      </summary>
      <div className="border-t border-line p-4">
        <p className="text-xs text-muted">
          {['P1', 'P2', 'P3']
            .filter((p) => project.priorities[p])
            .map((p) => `${p}: ${project.priorities[p].done} of ${project.priorities[p].total} done`)
            .join(' · ')}
        </p>
        <div role="group" aria-label={`Filter ${project.name} by column`} className="mt-3 flex flex-wrap gap-2">
          {['All', ...columns].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={column === c}
              onClick={() => setColumn(c)}
              className={`min-h-9 border px-3 text-xs ${column === c ? 'border-signal bg-signal text-bg' : 'border-line text-muted'}`}
            >
              {c}
              {c !== 'All' && ` ${project.counts[c]}`}
            </button>
          ))}
        </div>
        <ul className="mt-3 grid gap-x-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((card) => (
            <CardRow key={`${card.repo}#${card.number}`} card={card} status />
          ))}
        </ul>
      </div>
    </details>
  );
}

function Board({ data, onMerged }) {
  const [tab, setTab] = useState('move');
  const [merged, setMerged] = useState('');
  const { needsYou, blocked, pulls, shipped, projects } = data;

  const total = (status) => projects.reduce((sum, p) => sum + (status ? p.counts[status] || 0 : Object.values(p.counts).reduce((a, b) => a + b, 0)), 0);
  const ticker = `● ${needsYou.length} waiting for you ● ${blocked.length} blocked ● ${pulls.length} open pull requests ● ${total('Done')} cards shipped `.repeat(4);
  // Phones show one tab at a time; wider screens show everything.
  const onTab = (id) => (tab === id ? '' : 'max-md:hidden');

  return (
    <>
      <div aria-hidden="true" className="floor-ticker bg-signal py-1 text-xs font-bold text-bg uppercase">
        <div>
          {ticker}
          {ticker}
        </div>
      </div>
      <Header />
      <div className="grid grid-cols-4 gap-1.5 px-3 sm:gap-3 sm:px-6">
        <Stat value={needsYou.length} label="need you" tone="text-signal" />
        <Stat value={blocked.length} label="blocked" tone={blocked.length ? 'text-red-400' : ''} />
        <Stat value={pulls.length} label="pull requests" />
        <Stat
          value={
            <>
              {percent(total('Done'), total())}
              <span className="font-mono text-[0.6em]">%</span>
            </>
          }
          label="cards done"
        />
      </div>

      <div className="grid items-start gap-3 px-3 pt-3 pb-28 sm:px-6 md:grid-cols-2 md:pb-10 lg:grid-cols-[1.15fr_1.15fr_0.9fr]">
        <div className={`grid gap-3 ${onTab('move')}`}>
          <Tile title="▶ Your move" count={needsYou.length} tone="text-signal" empty="Nothing to approve.">
            {needsYou.map((card) => (
              <CardRow key={`${card.repo}#${card.number}`} card={card} note />
            ))}
          </Tile>
          <Tile title="■ Stopped" count={blocked.length} tone="text-red-400" hazard={blocked.length > 0} empty="Nothing is blocked.">
            {blocked.map((card) => (
              <CardRow key={`${card.repo}#${card.number}`} card={card} note />
            ))}
          </Tile>
        </div>

        <div className={`grid gap-3 ${onTab('dock')}`}>
          {merged && (
            <p role="status" className="border border-signal px-4 py-2 text-xs text-signal">
              {merged}
            </p>
          )}
          <Tile title="⇄ Loading dock" count={pulls.length} empty="No open pull requests.">
            {pulls.map((pull) => (
              <li key={`${pull.repo}#${pull.number}`} className="border-b border-line last:border-b-0">
                <a href={pull.url} target="_blank" rel="noopener noreferrer" className="block px-4 py-3 hover:bg-signal/5">
                  <p className="text-base font-medium break-words">{pull.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {[
                      `${shortRepo(pull.repo)} #${pull.number}`,
                      pull.draft && 'draft',
                      pull.fork && 'from a fork',
                      PROBLEMS[pull.checks],
                      pull.mergeable === 'CONFLICTING' && 'has conflicts',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </a>
                <MergePull
                  repo={pull.repo}
                  number={pull.number}
                  onMerged={() => {
                    setMerged(`Merged ${shortRepo(pull.repo)} #${pull.number}.`);
                    onMerged(pull);
                  }}
                />
              </li>
            ))}
          </Tile>
        </div>

        <div className={`max-lg:col-span-full ${onTab('machines')}`}>
          <Tile title="Last shipped" count={shipped.length} empty="Nothing shipped yet.">
            {shipped.map((card) => (
              <CardRow key={`${card.repo}#${card.number}`} card={card} />
            ))}
          </Tile>
        </div>

        <div className={`col-span-full grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3 ${onTab('machines')}`}>
          {projects.map((project) => (
            <Machine key={project.name} project={project} />
          ))}
        </div>
      </div>

      <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 border-t-2 border-signal bg-bg pb-[env(safe-area-inset-bottom)] md:hidden">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-14 text-sm font-bold ${tab === id ? 'bg-signal text-bg' : ''}`}
          >
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between gap-4 px-3 py-4 sm:px-6">
      <h1 className="pixel text-xl sm:text-3xl">
        Factory<span className="text-signal">_</span>floor
      </h1>
      <Link to="/admin" className="border border-line px-3 py-2 text-xs hover:border-signal">
        Exit ↗
      </Link>
    </header>
  );
}

export default function Factory() {
  useDocumentTitle('Factory');
  const [state, setState] = useState({ status: 'loading' });
  // Bumped after a card action, so the board behind the panel catches up.
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    const ctrl = new AbortController();
    api('/admin/factory/overview', { auth: true, signal: ctrl.signal })
      .then((data) => setState({ status: 'ready', data }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', message: err.message });
      });
    return () => ctrl.abort();
  }, [version]);

  const { status, data, message } = state;
  const drop = (pull) => setState((s) => ({ ...s, data: { ...s.data, pulls: s.data.pulls.filter((p) => p !== pull) } }));

  return (
    <div className="floor-app dark">
      {status === 'ready' && data.configured ? (
        <Board data={data} onMerged={drop} />
      ) : (
        <>
          <Header />
          <div className="px-3 sm:px-6">
            {status === 'loading' && <Spinner />}
            {status === 'error' && (
              <p role="alert" className="text-red-400">
                {message}
              </p>
            )}
            {status === 'ready' && (
              <p className="border border-dashed border-line p-6 text-muted">
                Not connected. Set GITHUB_TOKEN, FACTORY_BOARD_OWNER, FACTORY_BOARD_NUMBER and FACTORY_REPOS in Vercel, then redeploy.
              </p>
            )}
          </div>
        </>
      )}
      <Suspense fallback={null}>
        <Outlet context={reload} />
      </Suspense>
    </div>
  );
}
