import { Suspense, useCallback, useState } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ease } from '../lib/motion.js';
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
  // Admin pages swap without the curtain so editing stays quick.
  const key = pathname.startsWith('/admin') ? '/admin' : pathname;
  // The curtain only plays once someone has moved between pages, not on the first load.
  const [firstKey] = useState(key);
  const [moved, setMoved] = useState(false);
  if (!moved && key !== firstKey) setMoved(true);

  return (
    <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(lenis)}>
      <motion.div
        key={key}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.4 } }}
        exit={{ opacity: 0, transition: { duration: 0.35, ease } }}
      >
        {moved && key !== '/admin' && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[57] origin-top bg-signal"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: 0.8, ease }}
          />
        )}
        <Suspense fallback={<Spinner full />}>{outlet}</Suspense>
      </motion.div>
    </AnimatePresence>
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
