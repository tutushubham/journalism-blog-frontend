import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Spotlight from '../components/ui/Spotlight.jsx';
import Countdown from '../components/life/Countdown.jsx';
import VideoReel from '../components/life/VideoReel.jsx';
import { InstaPost, InstaProfile, instagramEmbed } from '../components/life/InstaFrame.jsx';
import { life, site } from '../config/site.js';
import { formatDate, isUpcoming, loadLife, SECTION_TITLES } from '../lib/life.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

const ORDER = ['running', 'treks', 'music', 'food', 'videos'];

function ExtLink({ href, children }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-cursor="Visit" className="label !text-fg link-line">
      {children} ↗
    </a>
  );
}

// Where each part of life lives: YouTube channels and Instagram pages, set in config/site.js.
function Follow({ section }) {
  const links = life.find((l) => l.section === section)?.links || [];
  if (!links.length) return null;
  return (
    <Reveal className="mt-10 flex flex-wrap items-center gap-3">
      <span className="label">Follow along</span>
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Visit"
          className="rounded-full border-2 border-fg px-4 py-1.5 font-mono text-xs transition-colors hover:bg-fg hover:text-bg"
        >
          {l.label} ↗
        </a>
      ))}
    </Reveal>
  );
}

function Chapter({ id, n, title, intro, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t-2 border-fg py-14 sm:py-20">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-3">
            <span className="text-signal">Chapter {n}</span>
          </p>
          <h2 id={`${id}-title`} className="brush ink-shadow text-[clamp(2.6rem,9vw,7rem)] leading-[1.02]">
            {title}
          </h2>
        </div>
        {intro && <p className="max-w-sm font-serif text-xl leading-snug italic text-muted">{intro}</p>}
      </Reveal>
      {children}
      <Follow section={id} />
    </section>
  );
}

function Running({ items }) {
  const [now] = useState(() => Date.now());
  const dated = items.filter((r) => r.date).sort((a, b) => a.date.localeCompare(b.date));
  const next = dated.filter((r) => isUpcoming(r, now));
  const done = dated.filter((r) => !isUpcoming(r, now)).reverse();
  const undated = items.filter((r) => !r.date);
  return (
    <>
      {next.length > 0 ? (
        <ol className="grid gap-5 lg:grid-cols-2">
          {next.map((r, i) => (
            <Reveal as="li" key={r.id ?? r.title} delay={i * 0.08}>
              <Spotlight className="panel halftone flex h-full flex-col gap-6 overflow-hidden rounded-3xl bg-card p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="rounded-full bg-signal px-3 py-1 font-mono text-xs text-[#0e0e0c]">
                    {i === 0 ? 'Up next' : 'Then'}
                  </span>
                  <span className="comic text-3xl">{r.stat}</span>
                </div>
                <div>
                  <h3 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{r.title}</h3>
                  <p className="label mt-2">
                    {formatDate(r.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                    {r.place && ` · ${r.place}`}
                  </p>
                </div>
                <Countdown date={r.date} />
                {r.note && <p className="text-muted">{r.note}</p>}
                <ExtLink href={r.link}>Race page</ExtLink>
              </Spotlight>
            </Reveal>
          ))}
        </ol>
      ) : (
        <p className="text-muted">No races on the calendar right now.</p>
      )}

      {(done.length > 0 || undated.length > 0) && (
        <div className="mt-12">
          <h3 className="label mb-4">Finished</h3>
          <ul>
            {[...done, ...undated].map((r) => (
              <li key={r.id ?? r.title} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-t border-line py-4 sm:grid-cols-[8rem_1fr_6rem_6rem]">
                <span className="label hidden sm:block">{formatDate(r.date)}</span>
                <span className="font-display text-xl font-semibold">{r.title}</span>
                <span className="comic text-xl">{r.stat}</span>
                <span className="font-mono text-sm text-signal">{r.result}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

// One peak per trek, drawn to scale by height, like a skyline of the mountains.
function Peaks({ treks }) {
  const list = treks
    .map((t) => ({ t, h: Number.parseInt(String(t.stat).replace(/[^\d]/g, ''), 10) }))
    .filter((x) => x.h > 0);
  if (list.length < 2) return null;
  const max = Math.max(...list.map((x) => x.h));
  const W = 100 * list.length;
  return (
    <svg viewBox={`0 0 ${W} 110`} aria-hidden="true" className="mb-10 h-28 w-full sm:h-36">
      <line x1="0" x2={W} y1="100" y2="100" stroke="var(--fg)" strokeWidth="2" />
      {list.map(({ t, h }, i) => {
        const top = 100 - (h / max) * 80;
        const cx = 100 * i + 50;
        return (
          <g key={t.id ?? t.title}>
            <polygon
              points={`${cx - 46},100 ${cx},${top} ${cx + 46},100`}
              fill={t.result ? 'none' : 'var(--signal)'}
              fillOpacity="0.85"
              stroke="var(--fg)"
              strokeWidth="2"
              strokeDasharray={t.result ? '5 4' : undefined}
              strokeLinejoin="round"
            />
            <text x={cx} y={top - 6} textAnchor="middle" className="fill-fg font-mono text-[9px]">
              {t.stat}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Treks({ items }) {
  return (
    <>
      <Peaks treks={items} />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t, i) => (
          <Reveal as="li" key={t.id ?? t.title} delay={i * 0.06}>
            <Spotlight className="panel flex h-full flex-col overflow-hidden rounded-3xl bg-card">
              <div className="halftone relative aspect-[4/3] overflow-hidden border-b-2 border-fg bg-bg">
                {t.imageUrl ? (
                  <img src={t.imageUrl} alt={t.title} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full flex-col justify-end p-5">
                    <span className="comic text-[clamp(3rem,8vw,4.5rem)] leading-none">{t.stat || '—'}</span>
                    <span className="label mt-1">above sea level</span>
                  </div>
                )}
                {t.result && (
                  <span className="absolute top-4 left-4 rounded-full bg-signal px-3 py-1 font-mono text-xs text-[#0e0e0c]">
                    {t.result}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="font-display text-2xl font-bold tracking-tight">{t.title}</h3>
                <p className="label">
                  {[t.place, t.imageUrl ? t.stat : '', t.date ? formatDate(t.date, { month: 'short', year: 'numeric' }) : '']
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {t.note && <p className="mt-1 flex-1 text-muted">{t.note}</p>}
                <ExtLink href={t.link}>See the footage</ExtLink>
              </div>
            </Spotlight>
          </Reveal>
        ))}
      </ul>
    </>
  );
}

function Simple({ items }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((x, i) => (
        <Reveal as="li" key={x.id ?? x.title} delay={i * 0.06}>
          <Spotlight className="panel flex h-full flex-col gap-3 overflow-hidden rounded-3xl bg-card p-6">
            {x.imageUrl && <img src={x.imageUrl} alt={x.title} loading="lazy" className="-mx-6 -mt-6 mb-2 aspect-video object-cover" />}
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-bold tracking-tight">{x.title}</h3>
              {x.stat && <span className="comic text-xl">{x.stat}</span>}
            </div>
            {x.note && <p className="flex-1 font-serif text-xl leading-snug italic">{x.note}</p>}
            <ExtLink href={x.link}>{x.link?.includes('youtube') ? 'Watch' : 'Follow along'}</ExtLink>
          </Spotlight>
        </Reveal>
      ))}
    </ul>
  );
}

function Food({ items }) {
  const withEmbed = items.map((x) => ({ x, e: instagramEmbed(x.link) }));
  const profiles = withEmbed.filter((w) => w.e?.kind === 'profile');
  const posts = withEmbed.filter((w) => w.e?.kind === 'post');
  const rest = withEmbed.filter((w) => !w.e).map((w) => w.x);
  return (
    <div className="flex flex-col gap-12">
      {profiles.map(({ x, e }) => (
        <Reveal key={x.id ?? x.title} className="mx-auto w-full max-w-4xl">
          <InstaProfile handle={e.handle} src={e.src} />
          {x.note && <p className="mt-4 text-center font-serif text-xl italic text-muted">{x.note}</p>}
        </Reveal>
      ))}
      {posts.length > 0 && (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map(({ x, e }, i) => (
            <Reveal as="li" key={x.id ?? x.link} delay={i * 0.06}>
              <InstaPost src={e.src} title={x.title} />
            </Reveal>
          ))}
        </ul>
      )}
      {rest.length > 0 && <Simple items={rest} />}
    </div>
  );
}

const CHANNEL_LINK = /youtube\.com\/(?:user|channel|c)\/|youtube\.com\/@/;

function Videos({ items }) {
  const channel = items.find((x) => CHANNEL_LINK.test(x.link || ''))?.link || site.socials.find((s) => s.label === 'YouTube')?.href;
  const rest = items.filter((x) => !CHANNEL_LINK.test(x.link || ''));
  return (
    <div className="flex flex-col gap-12">
      <VideoReel channelUrl={channel || 'https://www.youtube.com/@tutushubham'} />
      {rest.length > 0 && <Simple items={rest} />}
    </div>
  );
}

const INTROS = {
  running: 'Training for two races this season. The clocks run live.',
  treks: 'High trails in the Himalaya, filmed on the way up.',
  music: 'Strings, mostly, as Aquarius.',
  food: 'Plates worth a photo.',
  videos: 'The latest from Aquarius, my music channel. Running, travel and tech have channels of their own.',
};

export default function Life() {
  useDocumentTitle('Life');
  const [items, setItems] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    loadLife(ctrl.signal).then(setItems).catch(() => {});
    return () => ctrl.abort();
  }, []);

  const bySection = useMemo(() => {
    const map = Object.fromEntries(ORDER.map((s) => [s, []]));
    (items || []).forEach((x) => map[x.section]?.push(x));
    Object.values(map).forEach((list) => list.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)));
    return map;
  }, [items]);
  const chapters = ORDER.filter((s) => s === 'videos' || bySection[s].length > 0);

  return (
    <>
      <PageHeader eyebrow="Life" index="04" title="Off the keyboard">
        Running, mountains, music and food. The parts of life that happen away from a screen.
      </PageHeader>

      {items && (
        <>
          <nav aria-label="Chapters" className="-mx-2 mb-4 overflow-x-auto px-2 no-scrollbar">
            <ol className="flex w-max gap-2 rounded-full border-2 border-fg bg-bg p-1.5">
              {chapters.map((s, i) => (
                <li key={s}>
                  <a href={`#${s}`} className="block rounded-full px-3 py-1 font-mono text-xs transition-colors hover:bg-fg hover:text-bg">
                    {String(i + 1).padStart(2, '0')} {SECTION_TITLES[s]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {chapters.map((s, i) => (
            <Chapter key={s} id={s} n={String(i + 1).padStart(2, '0')} title={SECTION_TITLES[s]} intro={INTROS[s]}>
              {s === 'running' && <Running items={bySection.running} />}
              {s === 'treks' && <Treks items={bySection.treks} />}
              {s === 'food' && <Food items={bySection.food} />}
              {s === 'videos' && <Videos items={bySection.videos} />}
              {s === 'music' && <Simple items={bySection.music} />}
            </Chapter>
          ))}
        </>
      )}
    </>
  );
}
