import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import { featuredRepos, site } from '../config/site.js';
import { loadRepos, prettyName, sortRepos } from '../lib/github.js';
import { ease } from '../lib/motion.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

function RepoCard({ repo, featured, i }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease, delay: Math.min(i, 8) * 0.04 }}
      className="group flex flex-col rounded-3xl border border-line bg-card p-6 transition-colors duration-500 hover:border-signal"
    >
      <div className="flex items-start justify-between gap-3 font-mono text-xs text-muted">
        <span>{String(i + 1).padStart(2, '0')}</span>
        {featured && <span className="rounded-full bg-signal px-2.5 py-0.5 text-[#0e0e0c]">Featured</span>}
      </div>
      <h2 className="mt-8 font-display text-3xl leading-[0.95] font-bold tracking-[-0.03em] capitalize">{prettyName(repo.name)}</h2>
      <p className="mt-3 flex-1 text-sm text-muted">{repo.description || 'No description yet.'}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-sm">
        {repo.language && <span className="label">{repo.language}</span>}
        {repo.stargazers_count > 0 && <span className="label">★ {repo.stargazers_count}</span>}
        <span className="ml-auto flex gap-4">
          <a href={repo.html_url} target="_blank" rel="noopener noreferrer" data-cursor="Code" className="link-line font-medium">
            Code ↗
          </a>
          {repo.homepage && /^https?:\/\//.test(repo.homepage) && (
            <a href={repo.homepage} target="_blank" rel="noopener noreferrer" data-cursor="Live" className="link-line font-medium text-signal">
              Live ↗
            </a>
          )}
        </span>
      </div>
    </motion.li>
  );
}

export default function Projects() {
  useDocumentTitle('Projects');
  const [state, setState] = useState({ status: 'loading', repos: [], error: '' });
  const [lang, setLang] = useState('All');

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
  const languages = useMemo(() => {
    const counts = new Map();
    state.repos.forEach((r) => r.language && counts.set(r.language, (counts.get(r.language) || 0) + 1));
    return ['All', ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([l]) => l)];
  }, [state.repos]);
  const shown = lang === 'All' ? state.repos : state.repos.filter((r) => r.language === lang);

  return (
    <>
      <PageHeader eyebrow="Projects" index="02" title="Things I've built">
        Apps, games and experiments. This list comes straight from my GitHub, so it&apos;s always current.
      </PageHeader>

      {state.status === 'loading' && <Spinner />}
      {state.status === 'error' && (
        <p className="rounded-3xl border border-line p-6 text-muted">
          {state.error} You can see everything on{' '}
          <a href={`https://github.com/${site.github}`} className="link-line text-fg">
            GitHub
          </a>
          .
        </p>
      )}
      {state.status === 'ready' && (
        <>
          <div role="group" aria-label="Filter by language" className="mb-8 flex flex-wrap gap-2">
            {languages.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`rounded-full border px-4 py-1.5 font-mono text-xs transition-colors ${
                  lang === l ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:text-fg'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <motion.ul layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shown.map((r, i) => (
                <RepoCard key={r.id} repo={r} i={i} featured={featuredSet.has(r.name.toLowerCase())} />
              ))}
            </AnimatePresence>
          </motion.ul>
        </>
      )}
    </>
  );
}
