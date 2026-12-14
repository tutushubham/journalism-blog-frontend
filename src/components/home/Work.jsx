import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from 'motion/react';
import { featuredRepos, site } from '../../config/site.js';
import { loadRepos, ogImage, prettyName, sortRepos } from '../../lib/github.js';
import { ease, useFinePointer } from '../../lib/motion.js';
import Reveal from '../motion/Reveal.jsx';
import PrivateWork from '../projects/PrivateWork.jsx';

const placeholder = featuredRepos.map((name) => ({
  id: name,
  name,
  html_url: `https://github.com/${site.github}/${name}`,
}));

const year = (r) => (r.created_at ? new Date(r.created_at).getFullYear() : '');

// A small card that trails the mouse over the list and shows what the project is.
function Preview({ repo }) {
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX + 24);
      y.set(e.clientY + 24);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50" style={{ x, y }}>
      <AnimatePresence mode="popLayout">
        {repo && (
          <motion.div
            key={repo.id}
            className="w-80 overflow-hidden rounded-2xl border-2 border-fg bg-fg text-bg shadow-[6px_6px_0_var(--signal)]"
            initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.8, rotate: 4, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease }}
          >
            {/* Link preview: GitHub's own card for the repo. */}
            <img src={ogImage(repo.name)} alt="" width="1200" height="600" className="aspect-[2/1] w-full bg-bg object-cover" />
            <div className="p-4">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-signal">{repo.language || 'Project'}</p>
              <p className="mt-2 line-clamp-3 font-serif text-lg leading-snug italic">{repo.description || 'Open the code on GitHub.'}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Row({ repo, i, onHover }) {
  return (
    <motion.li layout="position" className="border-t border-line last:border-b">
      <a
        href={repo.html_url}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="Code"
        onPointerEnter={() => onHover(repo)}
        onPointerLeave={() => onHover(null)}
        className="group relative grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 overflow-hidden py-5 sm:grid-cols-[4rem_1fr_10rem_5rem] sm:py-7"
      >
        <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
        <span className="relative font-mono text-xs text-muted group-hover:text-[#0e0e0c]">{String(i + 1).padStart(2, '0')}</span>
        <span className="relative font-display text-[clamp(1.6rem,4.6vw,4.2rem)] leading-none font-bold tracking-[-0.035em] capitalize transition-transform duration-500 group-hover:translate-x-3 group-hover:text-[#0e0e0c]">
          {prettyName(repo.name)}
        </span>
        <span className="relative hidden text-sm text-muted group-hover:text-[#0e0e0c] sm:block">{repo.language || '—'}</span>
        <span className="relative text-right font-mono text-xs text-muted group-hover:text-[#0e0e0c]">
          {year(repo)} <span aria-hidden="true" className="inline-block transition-transform duration-500 group-hover:rotate-45">↗</span>
        </span>
      </a>
    </motion.li>
  );
}

function Tile({ repo, i }) {
  return (
    <motion.li layout="position" className="panel rounded-3xl bg-card">
      <a href={repo.html_url} target="_blank" rel="noopener noreferrer" data-cursor="Code" className="group flex h-full min-h-56 flex-col p-6">
        <div className="flex justify-between font-mono text-xs text-muted">
          <span>{String(i + 1).padStart(2, '0')}</span>
          <span>{repo.language || ''}</span>
        </div>
        <p className="mt-auto pt-8 font-display text-3xl leading-none font-bold tracking-tight capitalize group-hover:text-signal">
          {prettyName(repo.name)}
        </p>
        <p className="mt-3 line-clamp-2 text-sm text-muted">{repo.description || 'Open the code on GitHub.'}</p>
      </a>
    </motion.li>
  );
}

export default function Work() {
  const fine = useFinePointer();
  const [repos, setRepos] = useState(placeholder);
  const [view, setView] = useState('list');
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    loadRepos(ctrl.signal)
      .then((all) => {
        const picked = sortRepos(all).filter((r) => featuredRepos.some((f) => f.toLowerCase() === r.name.toLowerCase()));
        if (picked.length) setRepos(picked);
      })
      .catch(() => {
        /* keep the names from the config if GitHub is unreachable */
      });
    return () => ctrl.abort();
  }, []);

  // Scrolling moves the list under a still mouse without a leave event, so hide the card then.
  useEffect(() => {
    if (!hovered) return undefined;
    const hide = () => setHovered(null);
    window.addEventListener('scroll', hide, { passive: true, once: true });
    return () => window.removeEventListener('scroll', hide);
  }, [hovered]);

  return (
    <section id="work" aria-labelledby="work-heading" className="scroll-mt-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <p className="label mb-4">
            <span className="text-signal">(02)</span> Selected work
          </p>
          <h2 id="work-heading" className="font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Things I&apos;ve <span className="brush tracking-normal text-signal">built</span>
          </h2>
        </Reveal>
        <div role="group" aria-label="Layout" className="flex rounded-full border border-line p-1 font-mono text-[0.65rem] uppercase tracking-[0.14em]">
          {['list', 'grid'].map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded-full px-4 py-2 transition-colors ${view === v ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <PrivateWork title="Newest work" />

      <p className="label mb-6">Public on GitHub</p>
      <LayoutGroup>
        {view === 'list' ? (
          <ul>
            {repos.map((r, i) => (
              <Row key={r.id} repo={r} i={i} onHover={fine ? setHovered : () => {}} />
            ))}
          </ul>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((r, i) => (
              <Tile key={r.id} repo={r} i={i} />
            ))}
          </ul>
        )}
      </LayoutGroup>

      {fine && view === 'list' && <Preview repo={hovered} />}

      <Reveal className="mt-10">
        <Link to="/projects" className="font-display text-xl font-semibold tracking-tight">
          <span className="link-line">Every project, straight from GitHub</span> →
        </Link>
      </Reveal>
    </section>
  );
}
