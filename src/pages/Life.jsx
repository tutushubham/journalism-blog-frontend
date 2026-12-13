import PageHeader from '../components/PageHeader.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { life } from '../config/site.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function Life() {
  useDocumentTitle('Life');
  return (
    <>
      <PageHeader eyebrow="Life" index="04" title="Off the keyboard">
        The things that keep me going outside work. Each one has its own home, linked below.
      </PageHeader>
      <ol>
        {life.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 0.04} className="group border-t border-line py-8 last:border-b sm:py-12">
            <div className="grid gap-4 md:grid-cols-12 md:items-baseline">
              <span className="font-mono text-xs text-muted md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="font-display text-[clamp(2.6rem,8vw,7rem)] leading-[0.9] font-extrabold tracking-[-0.05em] transition-colors duration-500 group-hover:text-signal md:col-span-6">
                {item.title}
              </h2>
              <div className="md:col-span-5">
                <p className="font-serif text-2xl leading-snug italic">{item.text}</p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
                  {item.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" data-cursor="Visit" className="label !text-fg link-line">
                        {l.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </>
  );
}
