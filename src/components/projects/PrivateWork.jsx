import { newestProjects, site } from '../../config/site.js';
import Reveal from '../motion/Reveal.jsx';

// Newest work, each card linking to its public repo on GitHub.
export default function PrivateWork({ index, title = 'Newest work' }) {
  return (
    <section aria-labelledby="newest-work-heading" className="mb-16">
      <Reveal>
        <p id="newest-work-heading" className="label mb-6">
          {index && <span className="text-signal">({index})</span>} {title}
        </p>
      </Reveal>
      <ul className="grid gap-3 md:grid-cols-3">
        {newestProjects.map((p, i) => (
          <Reveal as="li" key={p.name} delay={i * 0.06} className="panel flex flex-col rounded-3xl bg-card p-6">
            <div className="flex justify-between font-mono text-xs text-muted">
              <span>{String(i + 1).padStart(2, '0')}</span>
              <span>{p.year}</span>
            </div>
            <h3 className="mt-8 font-display text-3xl leading-none font-bold tracking-tight">{p.name}</h3>
            <p className="mt-3 text-sm text-muted">{p.text}</p>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.08em]">
                  {s}
                </li>
              ))}
            </ul>
            <a
              href={`https://github.com/${site.github}/${p.repo}`}
              target="_blank"
              rel="noopener"
              data-cursor="Open"
              className="link-line mt-auto w-fit pt-6 font-mono text-xs uppercase tracking-[0.14em]"
            >
              Code on GitHub <span aria-hidden="true">↗</span>
              <span className="sr-only"> for {p.name}</span>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
