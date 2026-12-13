import { Link } from 'react-router';
import { sections } from '../../config/site.js';
import Reveal from '../motion/Reveal.jsx';

// The site's sections as one big table of contents.
export default function Index() {
  return (
    <section aria-labelledby="index-heading">
      <Reveal>
        <p id="index-heading" className="label mb-6">
          <span className="text-signal">(03)</span> Index
        </p>
      </Reveal>
      <ul>
        {sections.map((s, i) => (
          <Reveal as="li" key={s.to} delay={i * 0.05} className="border-t border-line last:border-b">
            <Link to={s.to} data-cursor="Open" className="group flex items-center justify-between gap-6 py-4 sm:py-6">
              <span className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-[clamp(2.6rem,9vw,8rem)] leading-[0.9] font-extrabold tracking-[-0.05em] transition-all duration-500 group-hover:translate-x-4 group-hover:text-signal">
                  {s.label}
                </span>
              </span>
              <span className="hidden max-w-xs text-right font-serif text-xl italic text-muted opacity-0 transition-all duration-500 group-hover:opacity-100 md:block">
                {s.blurb}
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
