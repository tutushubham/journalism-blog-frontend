import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '../../lib/motion.js';

// A thin vertical line that fills in orange as its container scrolls past.
// Used by the About timeline and the reading line on blog posts.
export default function ScrollLine({ target, className = '', offset = ['start 75%', 'end 55%'] }) {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset });
  const smooth = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.4 });
  const progress = reduced ? scrollYProgress : smooth;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute top-0 bottom-0 w-[2px] bg-line ${className}`}>
      <motion.div style={{ scaleY: progress }} className="absolute inset-0 origin-top bg-signal" />
      <motion.div
        style={{ top: useTransformPercent(progress) }}
        className="absolute left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-fg bg-signal"
      />
    </div>
  );
}

function useTransformPercent(v) {
  return useTransform(v, (p) => `${Math.min(100, Math.max(0, p * 100))}%`);
}
