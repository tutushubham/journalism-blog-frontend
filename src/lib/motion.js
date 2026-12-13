import { useEffect, useState, useSyncExternalStore } from 'react';

// One easing curve for the whole site: fast start, long soft landing.
export const ease = [0.16, 1, 0.3, 1];

function mediaStore(query) {
  return {
    subscribe(cb) {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const finePointer = mediaStore('(hover: hover) and (pointer: fine)');
const reducedMotion = mediaStore('(prefers-reduced-motion: reduce)');

// True on a desktop mouse or trackpad, false on phones and tablets.
export function useFinePointer() {
  return useSyncExternalStore(finePointer.subscribe, finePointer.get, () => false);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
}

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

// The current time in India, ticking every second.
export function useIndiaTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const parts = Object.fromEntries(timeFormat.formatToParts(now).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour) % 24;
  return { hh: parts.hour, mm: parts.minute, ss: parts.second, hour };
}
