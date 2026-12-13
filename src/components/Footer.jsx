import { Link } from 'react-router';
import { site } from '../config/site.js';
import { useAuth } from '../context/AuthContext.jsx';
import Clock from './Clock.jsx';
import Magnetic from './motion/Magnetic.jsx';
import Marquee from './motion/Marquee.jsx';
import { scrollToTop, useLenis } from './motion/SmoothScroll.jsx';

export default function Footer() {
  const { user, signOut } = useAuth();
  const lenis = useLenis();
  const linkedIn = site.socials.find((s) => s.label === 'LinkedIn')?.href;

  return (
    <footer className="relative mt-32 overflow-hidden border-t border-line">
      <a href={linkedIn} target="_blank" rel="noopener noreferrer" data-cursor="Say hi" className="group block py-10 sm:py-16">
        <Marquee speed={2.4} className="pb-[0.12em] font-display text-[18vw] leading-[1.05] font-extrabold tracking-tighter sm:text-[13vw]">
          <span className="px-[0.15em] transition-colors duration-500 group-hover:text-signal">Let&apos;s talk</span>
          <span className="px-[0.15em] font-serif font-normal italic text-signal transition-colors duration-500 group-hover:text-fg">
            say hello
          </span>
        </Marquee>
        <span className="sr-only">Say hello on LinkedIn</span>
      </a>

      <div className="grid gap-10 px-5 pb-8 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label mb-3">Elsewhere</p>
          <ul className="space-y-1">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-display text-2xl font-semibold tracking-tight hover:text-signal">
                  <span className="link-line">{s.label}</span> <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between gap-6 md:col-span-7 md:items-end">
          <Magnetic>
            <button
              type="button"
              onClick={() => scrollToTop(lenis, false)}
              className="flex size-24 items-center justify-center rounded-full border border-line font-mono text-[0.65rem] uppercase tracking-[0.14em] transition-colors hover:border-signal hover:bg-signal hover:text-[#0e0e0c]"
            >
              Back to top
            </button>
          </Magnetic>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end">
            <Clock />
            <span className="label">© {new Date().getFullYear()} {site.name}</span>
            {user ? (
              <button type="button" onClick={signOut} className="label link-line">
                Log out
              </button>
            ) : (
              <Link to="/admin/login" className="label link-line">
                Owner login
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
