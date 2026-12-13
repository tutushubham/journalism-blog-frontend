import { api } from './api.js';
import { defaultLife } from '../../shared/life.js';

export const SECTION_TITLES = {
  running: 'Running',
  treks: 'Treks',
  music: 'Music',
  food: 'Food',
  videos: 'Videos',
};

const fallback = () => defaultLife.map((d, i) => ({ id: null, sort: i, ...d }));

// Life items come from the site's own API, which the owner edits at /admin/life.
// If the API can't be reached, the page still shows the starting list.
export async function loadLife(signal) {
  try {
    const data = await api('/life', { signal });
    return Array.isArray(data.items) ? data.items : fallback();
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return fallback();
  }
}

// Races and trips are dated in India time; a day counts until it ends there.
export function istMidnight(date) {
  return new Date(`${date}T00:00:00+05:30`).getTime();
}

export function isUpcoming(item, now = Date.now()) {
  return Boolean(item.date) && istMidnight(item.date) + 24 * 3600 * 1000 > now;
}

export function formatDate(date, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'Asia/Kolkata' }).format(new Date(istMidnight(date)));
}
