import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import PrivateWork from '../components/projects/PrivateWork.jsx';
import Stats from '../components/projects/Stats.jsx';
import { SidewaysYears, StackedYears } from '../components/projects/YearTrack.jsx';
import { featuredRepos, site } from '../config/site.js';
import { featuredRank, loadRepos } from '../lib/github.js';
import { usePrefersReducedMotion } from '../lib/motion.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

const wide = {
  subscribe(cb) {
    const m = window.matchMedia('(min-width: 1024px)');
    m.addEventListener('change', cb);
    return () => m.removeEventListener('change', cb);
  },
  get: () => window.matchMedia('(min-width: 1024px)').matches,
};

const featuredSet = new Set(featuredRepos.map((f) => f.toLowerCase()));
const isFeatured = (r) => featuredSet.has(r.name.toLowerCase());

// Groups repos by the year they were started, newest year first. Inside a year, featured first, then newest.
function byYear(repos) {
  const map = new Map();
  repos.forEach((r) => {
    const y = new Date(r.created_at).getFullYear();
    if (!map.has(y)) map.set(y, []);
    map.get(y).push(r);
  });
  return [...map.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([y, list]) => [
      y,
      list.sort(
        (a, b) => featuredRank(a.name) - featuredRank(b.name) || new Date(b.created_at) - new Date(a.created_at),
      ),
    ]);
}

export default function Projects() {
  useDocumentTitle('Projects');
  const [state, setState] = useState({ status: 'loading', repos: [], error: '' });
  const [lang, setLang] = useState('All');
  const isWide = useSyncExternalStore(wide.subscribe, wide.get, () => false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const ctrl = new AbortController();
    loadRepos(ctrl.signal)
      .then((repos) => setState({ status: 'ready', repos, error: '' }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', repos: [], error: err.message });
      });
    return () => ctrl.abort();
  }, []);

  const languages = useMemo(() => {
    const counts = new Map();
    state.repos.forEach((r) => r.language && counts.set(r.language, (counts.get(r.language) || 0) + 1));
    return ['All', ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([l]) => l)];
  }, [state.repos]);
  const groups = useMemo(
    () => byYear(lang === 'All' ? state.repos : state.repos.filter((r) => r.language === lang)),
    [state.repos, lang],
  );

  return (
    <>
      <PageHeader eyebrow="Projects" index="02" title="Things I've built">
        My newest work first, then every public project on my GitHub, year by year. The public list updates by itself
        whenever I push something new.
      </PageHeader>

      <PrivateWork />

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
          <Stats repos={state.repos} />
          <div role="group" aria-label="Filter by language" className="mb-8 flex flex-wrap gap-2">
            {languages.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`rounded-full border-2 px-4 py-1.5 font-mono text-xs transition-colors ${
                  lang === l ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:border-fg hover:text-fg'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          {isWide && !reduced ? (
            <>
              <p className="label mb-2">Scroll down to travel through the years →</p>
              <SidewaysYears groups={groups} isFeatured={isFeatured} />
            </>
          ) : (
            <StackedYears groups={groups} isFeatured={isFeatured} />
          )}
        </>
      )}
    </>
  );
}
