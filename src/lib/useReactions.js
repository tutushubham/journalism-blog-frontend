import { useCallback, useEffect, useState } from 'react';
import { api, isOwnerBrowser } from './api.js';
import { readerId } from './reader.js';

// A view counts once the article has been on screen for this long.
export const READ_AFTER_SECONDS = 10;

const headers = () => ({ 'X-Reader-Id': readerId() });

// Views and claps for one article. Pass skipRead for the owner, whose visits never count.
export function useReactions(slug, { enabled = true, skipRead = false } = {}) {
  const [stats, setStats] = useState({ slug: null });
  const [busy, setBusy] = useState(false);
  const current = stats.slug === slug ? stats : null;

  useEffect(() => {
    if (!enabled) return undefined;
    const ctrl = new AbortController();
    const path = `/posts/${encodeURIComponent(slug)}`;
    const save = (data) => setStats({ slug, ...data });

    api(`${path}/reactions`, { headers: headers(), signal: ctrl.signal })
      .then(save)
      .catch(() => {});

    if (skipRead || isOwnerBrowser()) return () => ctrl.abort();

    // Count only the seconds the tab is visible, so a page left in the background does not count.
    let seen = 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      seen += 1;
      if (seen < READ_AFTER_SECONDS) return;
      clearInterval(timer);
      api(`${path}/read`, { method: 'POST', headers: headers(), signal: ctrl.signal })
        .then(save)
        .catch(() => {});
    }, 1000);
    return () => {
      clearInterval(timer);
      ctrl.abort();
    };
  }, [slug, enabled, skipRead]);

  const toggleClap = useCallback(async () => {
    if (!current || busy) return;
    const clapped = !current.clapped;
    const before = current;
    setBusy(true);
    // Show the change at once, and put it back if the server says no.
    setStats({ ...current, clapped, claps: Math.max(0, current.claps + (clapped ? 1 : -1)) });
    try {
      const data = await api(`/posts/${encodeURIComponent(slug)}/clap`, {
        method: 'PUT',
        body: { clapped },
        headers: headers(),
      });
      // Ignore the answer if the reader has moved on to another article.
      setStats((prev) => (prev.slug === slug ? { slug, ...data } : prev));
    } catch (err) {
      setStats((prev) => (prev.slug === slug ? before : prev));
      throw err;
    } finally {
      setBusy(false);
    }
  }, [current, busy, slug]);

  return { stats: current, toggleClap, busy };
}
