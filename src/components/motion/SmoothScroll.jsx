import { createContext, useContext, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { usePrefersReducedMotion } from '../../lib/motion.js';

const LenisContext = createContext(null);

// Smooth, weighted scrolling on desktop. Phones keep their own native scrolling,
// and people who ask for less motion get plain scrolling everywhere.
export function SmoothScroll({ children }) {
  const reduced = usePrefersReducedMotion();
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    if (reduced) return undefined;
    const instance = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 1 });
    // Lenis has to exist before anything can use it, so it is handed out once it starts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);
    return () => {
      instance.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export function useLenis() {
  return useContext(LenisContext);
}

export function scrollToTop(lenis, immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true });
  else window.scrollTo({ top: 0, behavior: immediate ? 'instant' : 'smooth' });
}
