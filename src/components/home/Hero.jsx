import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { about, site } from '../../config/site.js';
import { ease } from '../../lib/motion.js';
import { useIntroDone } from '../../lib/intro.js';
import SplitText from '../motion/SplitText.jsx';
import Magnetic from '../motion/Magnetic.jsx';
import { useLenis } from '../motion/SmoothScroll.jsx';
import GlowingDots from '../ui/GlowingDots.jsx';

const doing = ['build Android apps', 'build with AI agents', 'run road races', 'trek the Himalayas', 'play guitar', 'photograph food'];

function Rotator({ play }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!play) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % doing.length), 2400);
    return () => clearInterval(id);
  }, [play]);

  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <span className="sr-only">{doing.join(', ')}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={doing[i]}
          aria-hidden="true"
          className="brush ink-shadow-ink col-start-1 row-start-1 whitespace-nowrap pr-[0.1em] text-signal not-italic"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.7, ease }}
        >
          {doing[i]}.
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Hero() {
  const ready = useIntroDone();
  const ref = useRef(null);
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '28%']);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.1]);
  const [first, last] = site.name.split(' ');
  const now = about.work[0];

  const toWork = () => {
    const target = document.getElementById('work');
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -40 });
    else target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={ref} className="halftone relative isolate -mx-5 flex min-h-[calc(100svh-4rem)] flex-col justify-between px-5 pt-8 pb-8 sm:-mx-8 sm:min-h-[calc(100svh-5rem)] sm:px-8">
      <GlowingDots />
      <motion.div
        className="flex items-start justify-between gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.6 }}
      >
        <p className="label">
          <span className="text-signal">●</span> Portfolio, projects &amp; notes
        </p>
        <p className="label text-right">
          {now.roles[0].title}
          <br />
          at {now.place}
        </p>
      </motion.div>

      <motion.div style={{ y, opacity: fade }} className="will-change-transform">
        <h1 aria-label={site.name} className="ink-shadow font-display leading-[0.8] font-extrabold tracking-[-0.055em]">
          <span aria-hidden="true" className="flex items-end gap-[0.25em] text-[min(calc((100vw-2.5rem)*0.148),17rem)] sm:text-[min(calc((100vw-4rem)*0.148),17rem)]">
            <SplitText text={first} by="char" play={ready} delay={0.05} />
            <motion.span
              className="brush ink-shadow-ink mb-[0.12em] -rotate-3 text-[0.24em] text-signal"
              initial={{ opacity: 0, x: -20 }}
              animate={ready ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 1, ease, delay: 0.7 }}
            >
              ({site.nickname})
            </motion.span>
          </span>
          <span aria-hidden="true" className="block text-[min(calc((100vw-2.5rem)*0.148),17rem)] sm:text-[min(calc((100vw-4rem)*0.148),17rem)]">
            <SplitText text={last} by="char" play={ready} delay={0.25} stagger={0.03} />
          </span>
        </h1>
      </motion.div>

      <motion.div
        className="grid items-end gap-8 md:grid-cols-12"
        initial={{ opacity: 0, y: 30 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1, ease, delay: 0.9 }}
      >
        <p className="font-serif text-[clamp(1.9rem,4.6vw,4rem)] leading-[1] italic md:col-span-7">
          I <Rotator play={ready} />
        </p>
        <div className="flex items-end justify-between gap-6 md:col-span-5">
          <p className="max-w-xs text-sm text-muted sm:text-base">{site.intro}</p>
          <Magnetic>
            <button
              type="button"
              onClick={toWork}
              className="group flex size-24 shrink-0 items-center justify-center rounded-full border-2 border-fg bg-signal shadow-[4px_4px_0_var(--fg)] font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#0e0e0c] transition-transform duration-500 hover:scale-110 sm:size-28"
            >
              <span className="flex flex-col items-center gap-1">
                See work
                <span aria-hidden="true" className="text-base transition-transform duration-500 group-hover:translate-y-1">
                  ↓
                </span>
              </span>
            </button>
          </Magnetic>
        </div>
      </motion.div>
    </section>
  );
}
