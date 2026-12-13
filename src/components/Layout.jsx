import { Suspense, useCallback, useState } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ease, usePrefersReducedMotion } from '../lib/motion.js';
import Cursor from './motion/Cursor.jsx';
import Preloader from './motion/Preloader.jsx';
import { scrollToTop, SmoothScroll, useLenis } from './motion/SmoothScroll.jsx';
import Header from './Header.jsx';
import Spinner from './Spinner.jsx';
import Footer from './Footer.jsx';
import { IntroContext } from '../lib/intro.js';

const SEEN_KEY = 'site.intro-seen';

function firstVisit() {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  } catch {
    return false;
  }
}

function Pages() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const lenis = useLenis();
  const reduced = usePrefersReducedMotion();
  // Admin pages swap without the curtain so editing stays quick.
  const key = pathname.startsWith('/admin') ? '/admin' : pathname;
  // The curtain only plays once someone has moved between pages, not on the first load.
  const [firstKey] = useState(key);
  const [moved, setMoved] = useState(false);
  if (!moved && key !== firstKey) setMoved(true);

  return (
    <>
      <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(lenis)}>
        <motion.div
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.4 } }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease } }}
        >
          <Suspense fallback={<Spinner full />}>{outlet}</Suspense>
        </motion.div>
      </AnimatePresence>
      {/* The curtain lives outside the fading page so it stays solid and covers the header.
          It wipes up over the old page, then lifts off the new one. */}
      {moved && !reduced && key !== '/admin' && (
        <motion.div
          key={key}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[59] bg-signal"
          initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
          animate={{ clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] }}
          transition={{ duration: 1.1, times: [0, 0.32, 0.45, 1], ease }}
        />
      )}
    </>
  );
}

export default function Layout() {
  const [intro, setIntro] = useState(firstVisit);
  const done = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* private mode: the intro may show again, which is fine */
    }
    setIntro(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <IntroContext.Provider value={!intro}>
          <div className="grain flex min-h-dvh flex-col">
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-lg focus:bg-signal focus:px-3 focus:py-2 focus:text-[#0e0e0c]"
            >
              Skip to content
            </a>
            <Header />
            <main id="main" className="w-full flex-1 px-5 pt-16 sm:px-8 sm:pt-20">
              <Pages />
            </main>
            <Footer />
          </div>
          <Cursor />
          <AnimatePresence>{intro && <Preloader onDone={done} />}</AnimatePresence>
        </IntroContext.Provider>
      </SmoothScroll>
    </MotionConfig>
  );
}
