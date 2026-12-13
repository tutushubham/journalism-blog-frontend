import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

const thumb = (id, size = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
const embed = (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
const ALLOW = 'autoplay; encrypted-media; picture-in-picture; fullscreen';

const when = (iso) =>
  iso ? new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(iso)) : '';
const views = (n) => (n ? `${new Intl.NumberFormat('en', { notation: 'compact' }).format(n)} views` : '');

function PlayBadge({ big = false }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center rounded-full border-2 border-fg bg-signal text-bg shadow-[4px_4px_0_var(--color-fg)] transition-transform group-hover:scale-110 ${big ? 'h-20 w-20 text-3xl' : 'h-12 w-12 text-lg'}`}
    >
      ▶
    </span>
  );
}

// One big screen with the latest long video, and a film strip of the rest under it.
function Screen({ videos }) {
  const [current, setCurrent] = useState(videos[0]);
  const [playing, setPlaying] = useState(false);
  const [poster, setPoster] = useState('maxresdefault');

  const pick = (v) => {
    setCurrent(v);
    setPoster('maxresdefault');
    setPlaying(true);
  };

  return (
    <div>
      <div className="panel relative aspect-video overflow-hidden rounded-3xl bg-fg">
        {playing ? (
          <iframe key={current.id} src={embed(current.id)} title={current.title} allow={ALLOW} allowFullScreen className="absolute inset-0 h-full w-full" />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block h-full w-full" aria-label={`Play ${current.title}`}>
            <img
              src={thumb(current.id, poster)}
              onError={() => setPoster('hqdefault')}
              alt=""
              className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
            />
            <span className="halftone pointer-events-none absolute inset-0 opacity-30" />
            <span className="absolute inset-0 grid place-items-center">
              <PlayBadge big />
            </span>
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{current.title}</h3>
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          {[when(current.published), views(current.views)].filter(Boolean).join(' · ')}
        </p>
      </div>

      {videos.length > 1 && (
        <ul aria-label="More videos" className="no-scrollbar -mx-2 mt-6 flex snap-x gap-4 overflow-x-auto px-2 pb-3">
          {videos.map((v) => (
            <li key={v.id} className="w-56 shrink-0 snap-start sm:w-64">
              <button
                type="button"
                onClick={() => pick(v)}
                aria-pressed={v.id === current.id}
                className={`group block w-full text-left ${v.id === current.id ? '' : 'opacity-75 hover:opacity-100'}`}
              >
                <span className={`relative block aspect-video overflow-hidden rounded-2xl border-2 ${v.id === current.id ? 'border-signal' : 'border-fg'}`}>
                  <img src={thumb(v.id, 'mqdefault')} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity group-hover:opacity-100">
                    <PlayBadge />
                  </span>
                </span>
                <span className="mt-2 line-clamp-2 block text-sm font-medium">{v.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Shorts stand up like phones; each one plays in its own card.
function Shorts({ videos }) {
  const [playing, setPlaying] = useState(null);
  return (
    <div className="mt-14">
      <p className="label mb-5">
        <span className="text-signal">Shorts</span> · filmed on the trail
      </p>
      <ul className="no-scrollbar -mx-2 flex snap-x gap-5 overflow-x-auto px-2 pb-4">
        {videos.map((v, i) => (
          <li key={v.id} className={`w-44 shrink-0 snap-start sm:w-52 ${i % 2 ? 'sm:translate-y-6' : ''}`}>
            <div className="panel relative aspect-[9/16] overflow-hidden rounded-[2rem] bg-fg">
              {playing === v.id ? (
                <iframe src={embed(v.id)} title={v.title} allow={ALLOW} allowFullScreen className="absolute inset-0 h-full w-full" />
              ) : (
                <button type="button" onClick={() => setPlaying(v.id)} aria-label={`Play ${v.title}`} className="group absolute inset-0 block h-full w-full">
                  <img src={thumb(v.id)} alt="" loading="lazy" className="h-full w-full scale-[1.35] object-cover" />
                  <span className="absolute inset-0 grid place-items-center">
                    <PlayBadge />
                  </span>
                </button>
              )}
            </div>
            <p className="mt-3 line-clamp-2 text-sm font-medium">{v.title}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function VideoReel({ channelUrl }) {
  const [state, setState] = useState({ status: 'loading', videos: [], channel: channelUrl });

  useEffect(() => {
    const ctrl = new AbortController();
    api('/videos', { signal: ctrl.signal })
      .then((d) => setState({ status: 'ready', videos: d.videos || [], channel: d.channel || channelUrl }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState((s) => ({ ...s, status: 'error' }));
      });
    return () => ctrl.abort();
  }, [channelUrl]);

  const long = state.videos.filter((v) => !v.short);
  const shorts = state.videos.filter((v) => v.short);

  if (state.status === 'loading') {
    return <div role="status" aria-label="Loading videos" className="panel aspect-video animate-pulse rounded-3xl bg-card" />;
  }

  return (
    <div>
      {long.length > 0 && <Screen videos={long} />}
      {shorts.length > 0 && <Shorts videos={shorts} />}
      <a
        href={state.channel}
        target="_blank"
        rel="noreferrer"
        className="mt-10 inline-flex items-center gap-2 rounded-full border-2 border-fg px-5 py-2 font-mono text-sm transition-colors hover:bg-fg hover:text-bg"
      >
        {state.videos.length ? 'All videos on YouTube ↗' : 'Watch on YouTube ↗'}
      </a>
    </div>
  );
}
