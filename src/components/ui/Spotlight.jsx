import { useRef } from 'react';
import { useFinePointer } from '../../lib/motion.js';

// Aceternity-style card spotlight, written for this site: a soft orange glow follows the
// pointer inside the card. Off on touch screens. Pass the card's classes in className.
export default function Spotlight({ as: Comp = 'div', className = '', children, ...rest }) {
  const ref = useRef(null);
  const fine = useFinePointer();
  const move = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
  };
  return (
    <Comp ref={ref} onPointerMove={fine ? move : undefined} className={`spotlight ${className}`} {...rest}>
      {children}
    </Comp>
  );
}
