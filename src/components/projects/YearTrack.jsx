import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import RepoCover from './RepoCover.jsx';

// Desktop: scrolling down moves the years sideways, from the latest project back to the first.
export function SidewaysYears({ groups, isFeatured }) {
  const section = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [groups]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (v) => -v * dist);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  let n = 0;

  return (
    <section ref={section} aria-label="Projects by year" className="relative -mx-8" style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
        <motion.div ref={track} style={{ x }} className="flex w-max items-start gap-20 px-8">
          {groups.map(([year, repos]) => (
            <div key={year} className="flex items-start gap-6">
              <div className="flex w-28 shrink-0 flex-col items-start">
                <span className="comic text-[6.5rem] leading-[0.85] text-signal [writing-mode:vertical-rl] rotate-180">{year}</span>
                <span className="label mt-3">
                  {repos.length} {repos.length === 1 ? 'project' : 'projects'}
                </span>
              </div>
              <ol className="flex items-start gap-6">
                {repos.map((r) => (
                  <li key={r.id} className="shrink-0">
                    <RepoCover repo={r} featured={isFeatured(r)} i={n++} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </motion.div>
        <div aria-hidden="true" className="mx-8 mt-10 h-[3px] bg-line">
          <motion.div style={{ width: bar }} className="h-full bg-signal" />
        </div>
      </div>
    </section>
  );
}

// Phones and reduced motion: years stacked down the page, each label sticking while you pass it.
export function StackedYears({ groups, isFeatured }) {
  let n = 0;
  return (
    <div>
      {groups.map(([year, repos]) => (
        <section key={year} aria-label={`${year}`} className="relative border-t-2 border-fg pt-4 pb-12">
          <div className="sticky top-16 z-10 -mx-1 mb-4 flex items-baseline gap-3 bg-bg/90 px-1 py-2 backdrop-blur">
            <span className="comic text-5xl leading-none text-signal">{year}</span>
            <span className="label">
              {repos.length} {repos.length === 1 ? 'project' : 'projects'}
            </span>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((r) => (
              <li key={r.id}>
                <RepoCover repo={r} featured={isFeatured(r)} i={n++} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
