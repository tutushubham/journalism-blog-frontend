import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { about, life } from '../../config/site.js';
import { api } from '../../lib/api.js';
import { withStaticPosts } from '../../content/posts.js';
import { useFinePointer, useIndiaTime } from '../../lib/motion.js';
import CountUp from '../motion/CountUp.jsx';
import Reveal from '../motion/Reveal.jsx';

// A card with a soft glow that follows the mouse.
function Card({ className = '', delay = 0, children }) {
  const fine = useFinePointer();
  const track = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <Reveal
      delay={delay}
      onPointerMove={fine ? track : undefined}
      className={`panel group relative overflow-hidden rounded-3xl bg-card p-6 sm:p-7 ${className}`}
    >
      {fine && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: 'radial-gradient(420px circle at var(--mx) var(--my), rgb(255 77 28 / 0.14), transparent 45%)' }}
        />
      )}
      <div className="relative flex h-full flex-col">{children}</div>
    </Reveal>
  );
}

function greeting(hour) {
  if (hour < 5) return 'Late night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function TimeCard() {
  const { hh, mm, hour } = useIndiaTime();
  return (
    <Card className="halftone halftone-tl lg:col-span-2" delay={0.08}>
      <p className="label">Local time</p>
      <p className="comic mt-auto pt-10 text-8xl leading-none tabular-nums">
        {hh}
        <span className="animate-pulse text-signal">:</span>
        {mm}
      </p>
      <p className="mt-3 font-serif text-xl italic text-muted">{greeting(hour)} from India.</p>
    </Card>
  );
}

function LatestPost() {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    const ctrl = new AbortController();
    api('/posts?page=1', { signal: ctrl.signal })
      .then((d) => setState({ status: 'ready', post: withStaticPosts(d).posts[0] }))
      .catch((err) => err.name !== 'AbortError' && setState({ status: 'error', post: withStaticPosts({}).posts[0] }));
    return () => ctrl.abort();
  }, []);
  const post = state.post;

  return (
    <Card className="lg:col-span-2" delay={0.12}>
      <p className="label">Latest writing</p>
      {post ? (
        <Link to={`/blog/${post.slug}`} data-cursor="Read" className="mt-auto block pt-10">
          <span className="font-display text-2xl leading-tight font-bold tracking-tight group-hover:text-signal">{post.title}</span>
          {post.excerpt && <span className="mt-2 line-clamp-2 block text-sm text-muted">{post.excerpt}</span>}
        </Link>
      ) : (
        <Link to="/blog" className="mt-auto block pt-10">
          <span className="font-display text-2xl leading-tight font-bold tracking-tight">
            {state.status === 'loading' ? 'Loading…' : 'The first post is on its way.'}
          </span>
          <span className="mt-2 block font-serif text-lg italic text-muted">Notes on Android and what I learn.</span>
        </Link>
      )}
    </Card>
  );
}

export default function Bento() {
  const now = about.work[0];
  return (
    <div className="grid auto-rows-[minmax(14rem,auto)] gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <Card className="halftone sm:col-span-2 lg:col-span-4 lg:row-span-2">
        <p className="label">Right now</p>
        <p className="mt-6 max-w-2xl font-display text-[clamp(2rem,4.4vw,3.8rem)] leading-[0.98] font-bold tracking-[-0.03em]">
          {now.roles[0].title} at <span className="brush tracking-normal text-signal">{now.place}</span>, running
          the shared Android platform behind the MakeMyTrip and Goibibo apps.
        </p>
        <div className="mt-auto grid grid-cols-2 gap-6 border-t border-line pt-6">
          <div>
            <CountUp to={10} suffix=" min" className="comic text-6xl sm:text-7xl" />
            <p className="mt-2 text-sm text-muted">builds, down from over an hour, with Gradle plugins and CI/CD.</p>
          </div>
          <div>
            <CountUp to={new Date().getFullYear() - about.since} suffix="+" className="comic text-6xl sm:text-7xl" />
            <p className="mt-2 text-sm text-muted">years building Android apps, since my first internship in {about.since}.</p>
          </div>
        </div>
      </Card>

      <TimeCard />
      <LatestPost />

      <Card className="lg:col-span-3" delay={0.05}>
        <p className="label">Toolbox</p>
        <ul className="mt-auto flex flex-wrap gap-2 pt-8">
          {about.skills.map((s) => (
            <li
              key={s}
              className="rounded-full border border-line px-3.5 py-1.5 text-sm transition-colors duration-300 hover:border-signal hover:bg-signal hover:text-[#0e0e0c]"
            >
              {s}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="lg:col-span-3" delay={0.1}>
        <div className="flex items-baseline justify-between">
          <p className="label">Away from the keyboard</p>
          <Link to="/life" className="label link-line !text-fg">
            Life →
          </Link>
        </div>
        <ul className="mt-auto pt-6">
          {life.slice(0, 4).map((l) => (
            <li key={l.title} className="flex items-baseline justify-between gap-4 border-t border-line py-2.5">
              <span className="font-display text-xl font-semibold tracking-tight">{l.title}</span>
              <span className="truncate text-right font-serif text-base italic text-muted">{l.text.split('.')[0]}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
