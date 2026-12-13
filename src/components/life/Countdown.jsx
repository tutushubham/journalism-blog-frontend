import { useEffect, useState } from 'react';
import { istMidnight } from '../../lib/life.js';

function split(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

// A live countdown to the start of a race day (India time), ticking each second.
export default function Countdown({ date }) {
  const target = istMidnight(date);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = target - now;
  if (left <= 0) return <p className="comic text-4xl text-signal">Race day!</p>;
  const t = split(left);
  const cells = [
    ['days', t.d],
    ['hrs', t.h],
    ['min', t.m],
    ['sec', t.s],
  ];
  return (
    <div className="flex gap-2 sm:gap-3" role="timer" aria-label={`${t.d} days to go`}>
      {cells.map(([label, v]) => (
        <div key={label} className="min-w-[3.6rem] rounded-xl border-2 border-fg bg-bg px-2 pt-1 pb-1.5 text-center sm:min-w-[4.5rem]">
          <span aria-hidden className="comic block text-[clamp(2rem,6vw,3.4rem)] leading-none tabular-nums">
            {String(v).padStart(label === 'days' ? 1 : 2, '0')}
          </span>
          <span aria-hidden className="label">{label}</span>
        </div>
      ))}
    </div>
  );
}
