import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useFinePointer, usePrefersReducedMotion } from '../../lib/motion.js';

// Simple original glyphs, drawn for this site, so no icon set or brand file is copied.
const icons = {
  GitHub: (
    <path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  LinkedIn: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13c0-1.6 1-2.6 2.4-2.6S16.5 11.4 16.5 13v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  Instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
    </>
  ),
  YouTube: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
    </>
  ),
};

function DockItem({ item, mouseX, magnify }) {
  const ref = useRef(null);
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - r.left - r.width / 2 : Infinity;
  });
  const size = useSpring(useTransform(distance, [-140, 0, 140], [48, 76, 48]), { mass: 0.1, stiffness: 160, damping: 12 });
  return (
    <motion.a
      ref={ref}
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={item.label}
      data-cursor={item.label}
      style={magnify ? { width: size, height: size } : undefined}
      className="group relative flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-fg bg-card text-fg transition-colors hover:bg-signal hover:text-[#0e0e0c]"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[45%]">
        {icons[item.label] ?? <circle cx="12" cy="12" r="6" fill="currentColor" />}
      </svg>
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md border-2 border-fg bg-bg px-2 py-0.5 font-mono text-[0.65rem] whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.label}
      </span>
    </motion.a>
  );
}

// Aceternity-style floating dock, written for this site: icons grow as the pointer passes.
// On touch screens or with reduced motion it is a plain row of icons.
export default function FloatingDock({ items, className = '' }) {
  const mouseX = useMotionValue(Infinity);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const magnify = fine && !reduced;
  return (
    <motion.nav
      aria-label="Social links"
      onMouseMove={(e) => magnify && mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={`flex h-20 w-max items-end gap-3 rounded-full border-2 border-fg bg-bg px-4 pb-4 shadow-[5px_5px_0_var(--fg)] ${className}`}
    >
      {items.map((item) => (
        <DockItem key={item.label} item={item} mouseX={mouseX} magnify={magnify} />
      ))}
    </motion.nav>
  );
}
