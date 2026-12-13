import CountUp from '../motion/CountUp.jsx';
import Reveal from '../motion/Reveal.jsx';

// Live numbers worked out from the GitHub list each visit.
export default function Stats({ repos }) {
  const stars = repos.reduce((n, r) => n + (r.stargazers_count || 0), 0);
  const years = repos.map((r) => new Date(r.created_at).getFullYear());
  const first = Math.min(...years);
  const last = Math.max(...repos.map((r) => new Date(r.pushed_at).getFullYear()));
  const counts = new Map();
  repos.forEach((r) => r.language && counts.set(r.language, (counts.get(r.language) || 0) + 1));
  const langs = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const top = langs.slice(0, 5);
  const totalLang = langs.reduce((n, [, c]) => n + c, 0) || 1;
  const shades = ['var(--signal)', 'var(--fg)', 'color-mix(in srgb, var(--signal) 55%, var(--bg))', 'var(--muted)', 'color-mix(in srgb, var(--fg) 35%, var(--bg))'];

  return (
    <Reveal className="mb-14">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
        {[
          { to: repos.length, text: 'public projects' },
          { to: stars, text: 'stars on GitHub' },
          { to: langs.length, text: 'languages used' },
          { to: Number.isFinite(first) ? last - first + 1 : 0, text: Number.isFinite(first) ? `years building, ${first} to ${last}` : 'years building' },
        ].map((s) => (
          <div key={s.text} className="border-t-2 border-fg pt-3">
            <CountUp to={s.to} className="comic text-6xl sm:text-7xl" />
            <p className="mt-1 text-sm text-muted">{s.text}</p>
          </div>
        ))}
      </div>
      {top.length > 0 && (
        <div className="mt-10">
          <div className="flex h-4 overflow-hidden rounded-full border-2 border-fg" role="img" aria-label={`Top languages: ${top.map(([l, c]) => `${l} ${c}`).join(', ')}`}>
            {top.map(([l, c], i) => (
              <span key={l} style={{ width: `${(c / totalLang) * 100}%`, background: shades[i] }} className="h-full border-r-2 border-fg last:border-r-0" />
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {top.map(([l, c], i) => (
              <li key={l} className="label flex items-center gap-2 !text-fg">
                <span aria-hidden="true" className="size-2.5 rounded-full border border-fg" style={{ background: shades[i] }} />
                {l} <span className="text-muted">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Reveal>
  );
}
