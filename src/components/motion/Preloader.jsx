import { useEffect, useRef } from 'react';
import { animate, motion } from 'motion/react';
import { site } from '../../config/site.js';
import { ease } from '../../lib/motion.js';

// The short count to 100 that opens the site once per visit.
export default function Preloader({ onDone }) {
  const count = useRef(null);
  const bar = useRef(null);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 1.5,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => {
        if (count.current) count.current.textContent = String(Math.round(v)).padStart(3, '0');
        if (bar.current) bar.current.style.transform = `scaleX(${v / 100})`;
      },
      onComplete: () => setTimeout(onDone, 180),
    });
    return () => controls.stop();
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col justify-between bg-fg p-5 text-bg sm:p-8"
      exit={{ y: '-100%', transition: { duration: 0.9, ease } }}
      role="status"
      aria-label="Loading"
    >
      <div className="flex justify-between font-mono text-[0.7rem] uppercase tracking-[0.14em] opacity-70">
        <span>{site.brand}</span>
        <span>Portfolio · {new Date().getFullYear()}</span>
      </div>
      <div>
        <p className="overflow-hidden font-serif text-3xl italic sm:text-5xl">
          <motion.span
            className="inline-block"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.1 }}
          >
            {site.tagline}
          </motion.span>
        </p>
        <div className="mt-6 flex items-end justify-between gap-4">
          <div className="h-px flex-1 bg-bg/20">
            <div ref={bar} className="h-px origin-left scale-x-0 bg-signal" />
          </div>
          <span ref={count} className="font-display text-[22vw] leading-[0.75] font-extrabold tracking-tighter tabular-nums sm:text-[12rem]">
            000
          </span>
        </div>
      </div>
    </motion.div>
  );
}
