import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { sections, site } from '../config/site.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { ease } from '../lib/motion.js';
import Clock from './Clock.jsx';
import { useLenis } from './motion/SmoothScroll.jsx';

function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${next} mode`} className={`label !text-current link-line ${className}`}>
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}

const num = (i) => String(i + 1).padStart(2, '0');

function MobileMenu({ onClose, user }) {
  return (
    <motion.div
      id="mobile-nav"
      data-cursor-plain
      className="fixed inset-0 z-[55] flex flex-col bg-signal px-5 pt-24 pb-8 text-[#0e0e0c] md:hidden"
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.7, ease }}
      data-lenis-prevent
    >
      <nav aria-label="Main" className="flex-1">
        <ul>
          {[{ to: '/', label: 'Home' }, ...sections, ...(user ? [{ to: '/admin', label: 'Dashboard' }] : [])].map((s, i) => (
            <li key={s.to} className="overflow-hidden border-b border-[#0e0e0c]/20">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.06 }}
              >
                <NavLink to={s.to} end onClick={onClose} className="flex items-baseline gap-3 py-2 font-display text-[13vw] leading-none font-bold tracking-tight">
                  <span className="font-mono text-xs font-normal">{num(i)}</span>
                  {s.label}
                </NavLink>
              </motion.div>
            </li>
          ))}
        </ul>
      </nav>
      <motion.ul
        className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-[0.14em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.5 } }}
      >
        {site.socials.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label} ↗
            </a>
          </li>
        ))}
      </motion.ul>
    </motion.div>
  );
}

export default function Header() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const lenis = useLenis();
  // The menu closes by itself when the page changes.
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return undefined;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setOpenOn(null);
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, lenis]);

  return (
    <>
      <header data-cursor-plain={open || undefined} className={`fixed inset-x-0 top-0 z-[58] ${open ? 'text-[#0e0e0c]' : 'text-[#efebe3] mix-blend-difference'}`}>
        <div className="flex items-start justify-between gap-6 px-5 py-4 sm:px-8 sm:py-5">
          <Link to="/" className="font-display text-lg leading-none font-bold tracking-tight" data-cursor="Home">
            {site.brand}
            <span>*</span>
          </Link>

          <Clock className="!text-current hidden lg:block" />

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-6">
              {sections.map((s, i) => (
                <li key={s.to}>
                  <NavLink to={s.to} className={({ isActive }) => `group flex items-baseline gap-1.5 text-sm font-medium ${isActive ? 'opacity-100' : 'opacity-80 hover:opacity-100'}`}>
                    {({ isActive }) => (
                      <>
                        <span className="font-mono text-[0.6rem]">({num(i)})</span>
                        <span className={`link-line ${isActive ? '!bg-[length:100%_1px]' : ''}`}>{s.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
              {user && (
                <li>
                  <NavLink to="/admin" end className="link-line text-sm font-medium">
                    Dashboard
                  </NavLink>
                </li>
              )}
              <li>
                <ThemeToggle />
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-5 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpenOn(open ? null : pathname)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="label !text-current"
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{open && <MobileMenu onClose={() => setOpenOn(null)} user={user} />}</AnimatePresence>
    </>
  );
}
