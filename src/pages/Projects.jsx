import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import { featuredRepos, site } from '../config/site.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

const CACHE_KEY = 'site.repos';
const CACHE_MS = 60 * 60 * 1000;

function prettyName(name) {
  return name.replace(/[-_]+/g, ' ');
}

function sortRepos(repos) {
  const rank = (r) => {
    const i = featuredRepos.findIndex((f) => f.toLowerCase() === r.name.toLowerCase());
    return i === -1 ? Infinity : i;
  };
  return [...repos].sort((a, b) => rank(a) - rank(b) || new Date(b.pushed_at) - new Date(a.pushed_at));
}

// GitHub allows 60 requests an hour without a key, so the list is kept for an hour in the browser.
async function loadRepos(signal) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.repos;
  } catch {
    /* ignore a broken cache */
  }
  const res = await fetch(`https://api.github.com/users/${site.github}/repos?per_page=100&sort=pushed`, { signal });
  if (!res.ok) throw new Error(res.status === 403 ? 'GitHub is limiting requests right now.' : 'GitHub did not answer.');
  const repos = (await res.json())
    .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== `${site.github}.github.io`)
    .map(({ id, name, description, html_url, homepage, language, stargazers_count, pushed_at, topics }) => ({
      id, name, description, html_url, homepage, language, stargazers_count, pushed_at, topics,
    }));
  sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos }));
  return repos;
}

function RepoCard({ repo, featured }) {
  return (
    <li className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-semibold capitalize text-stone-900 dark:text-stone-50">{prettyName(repo.name)}</h3>
        {featured && (
          <span className="shrink-0 rounded-full bg-accent-500/15 px-2.5 py-0.5 text-xs font-medium text-accent-600 dark:text-accent-400">
            Featured
          </span>
        )}
      </div>
      <p className="mt-2 flex-1 text-sm text-stone-600 dark:text-stone-400">{repo.description || 'No description yet.'}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {repo.language && <span className="text-stone-500">{repo.language}</span>}
        {repo.stargazers_count > 0 && <span className="text-stone-500">★ {repo.stargazers_count}</span>}
        <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-600 hover:underline dark:text-accent-400">
          Code ↗
        </a>
        {repo.homepage && /^https?:\/\//.test(repo.homepage) && (
          <a href={repo.homepage} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-600 hover:underline dark:text-accent-400">
            Live ↗
          </a>
        )}
      </div>
    </li>
  );
}

export default function Projects() {
  useDocumentTitle('Projects');
  const [state, setState] = useState({ status: 'loading', repos: [], error: '' });

  useEffect(() => {
    const ctrl = new AbortController();
    loadRepos(ctrl.signal)
      .then((repos) => setState({ status: 'ready', repos: sortRepos(repos), error: '' }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', repos: [], error: err.message });
      });
    return () => ctrl.abort();
  }, []);

  const featuredSet = new Set(featuredRepos.map((f) => f.toLowerCase()));

  return (
    <>
      <PageHeader eyebrow="Projects" title="Things I've built">
        Apps, games and experiments. This list comes straight from my GitHub, so it&apos;s always current.
      </PageHeader>

      {state.status === 'loading' && <Spinner />}
      {state.status === 'error' && (
        <p className="rounded-xl border border-stone-200 p-5 text-stone-600 dark:border-stone-800 dark:text-stone-400">
          {state.error} You can see everything on{' '}
          <a href={`https://github.com/${site.github}`} className="font-medium text-accent-600 hover:underline dark:text-accent-400">
            GitHub
          </a>
          .
        </p>
      )}
      {state.status === 'ready' && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {state.repos.map((r) => (
            <RepoCard key={r.id} repo={r} featured={featuredSet.has(r.name.toLowerCase())} />
          ))}
        </ul>
      )}
    </>
  );
}
