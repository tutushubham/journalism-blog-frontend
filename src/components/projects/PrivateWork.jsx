import { privateProjects } from '../../config/site.js';
import Reveal from '../motion/Reveal.jsx';

// Newer work kept in private repos. No links, on purpose: the code is not public.
export default function PrivateWork({ index, title = 'Newest work' }) {
  return (
    <section aria-labelledby="private-work-heading" className="mb-16">
      <Reveal>
        <p id="private-work-heading" className="label mb-6">
          {index && <span className="text-signal">({index})</span>} {title}{' '}
          <span className="text-muted">· private repos, so no code links</span>
        </p>
      </Reveal>
      <ul className="grid gap-3 md:grid-cols-3">
        {privateProjects.map((p, i) => (
          <Reveal as="li" key={p.name} delay={i * 0.06} className="panel flex flex-col rounded-3xl bg-card p-6">
            <div className="flex justify-between font-mono text-xs text-muted">
              <span>{String(i + 1).padStart(2, '0')}</span>
              <span>{p.year} · Private</span>
            </div>
            <h3 className="mt-8 font-display text-3xl leading-none font-bold tracking-tight">{p.name}</h3>
            <p className="mt-3 text-sm text-muted">{p.text}</p>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
              {p.stack.map((s) => (
                <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.08em]">
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
