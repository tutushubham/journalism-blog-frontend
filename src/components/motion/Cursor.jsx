import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useFinePointer } from '../../lib/motion.js';

// A small dot that follows the mouse and grows into a label over links.
// Only on devices with a real mouse; phones never see it.
export default function Cursor() {
  const fine = useFinePointer();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.3 });
  const [hover, setHover] = useState({ on: false, label: '', plain: false });

  useEffect(() => {
    if (!fine) return undefined;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e) => {
      const el = e.target.closest?.('a, button, [data-cursor]');
      // Over the orange menu the blended dot turns blue, so draw it in ink there.
      const plain = Boolean(e.target.closest?.('[data-cursor-plain]'));
      setHover(el ? { on: true, label: el.getAttribute('data-cursor') || '', plain } : { on: false, label: '', plain });
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
    };
  }, [fine, x, y]);

  if (!fine) return null;
  const size = hover.label ? 88 : hover.on ? 44 : 10;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[80] flex items-center justify-center rounded-full ${hover.label ? 'bg-fg' : hover.plain ? 'bg-[#0e0e0c]/25' : 'bg-[#efebe3] mix-blend-difference'}`}
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      animate={{ width: size, height: size }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      {hover.label && (
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-bg">{hover.label}</span>
      )}
    </motion.div>
  );
}
