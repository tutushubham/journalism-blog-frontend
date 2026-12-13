import { useEffect, useRef } from 'react';
import { animate, useInView } from 'motion/react';
import { ease } from '../../lib/motion.js';

// A number that counts up from zero the first time it is seen.
export default function CountUp({ to, duration = 1.6, suffix = '', className = '' }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });

  useEffect(() => {
    if (!seen || !ref.current) return undefined;
    const node = ref.current;
    const controls = animate(0, to, {
      duration,
      ease,
      onUpdate: (v) => {
        node.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [seen, to, duration, suffix]);

  return (
    <span className={className}>
      <span className="sr-only">{`${to}${suffix}`}</span>
      <span ref={ref} aria-hidden="true">{`0${suffix}`}</span>
    </span>
  );
}
