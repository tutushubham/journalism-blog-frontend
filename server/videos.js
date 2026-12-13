import express from 'express';

// Videos come from the public YouTube feed of the Aquarius channel, so new uploads
// show up on the site by themselves. No API key is needed.
export const CHANNEL_ID = 'UCpULH4NsW70jDRjQiBBZX9w';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CACHE_MS = 30 * 60 * 1000;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function decode(s) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1].trim()) : '';
};
const attr = (xml, name, key) => {
  const m = xml.match(new RegExp(`<${name}[^>]*\\s${key}="([^"]*)"`));
  return m ? decode(m[1]) : '';
};

// Drops hashtags and the channel's own "| Aquarius | IIIT" tags from a title.
export function cleanTitle(raw) {
  const parts = raw
    .split('|')
    .map((p) => p.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/\s+/g, ' ').trim())
    .map((p) => p.replace(/\s*\baquarius(?:\s+iiit)?\s*$/i, '').trim())
    .filter((p) => p && !/^iiit( gwalior)?$/i.test(p));
  return parts.join(' · ') || raw.trim();
}

export function parseFeed(xml) {
  const entries = xml.split('<entry>').slice(1);
  return entries
    .map((e) => {
      const id = tag(e, 'yt:videoId');
      if (!/^[\w-]{11}$/.test(id)) return null;
      const link = attr(e, 'link', 'href');
      return {
        id,
        title: cleanTitle(tag(e, 'title')),
        published: tag(e, 'published'),
        views: Number(attr(e, 'media:statistics', 'views')) || 0,
        short: link.includes('/shorts/'),
      };
    })
    .filter(Boolean);
}

let cache = { at: 0, videos: null };

export function videosRouter({ fetchImpl = globalThis.fetch } = {}) {
  const router = express.Router();
  router.get('/videos', async (_req, res) => {
    const fresh = cache.videos && Date.now() - cache.at < CACHE_MS;
    if (!fresh) {
      try {
        const r = await fetchImpl(FEED_URL, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error(`feed ${r.status}`);
        cache = { at: Date.now(), videos: parseFeed(await r.text()) };
      } catch {
        if (!cache.videos) {
          res.set('Cache-Control', 'no-store');
          return res.status(502).json({ error: 'Videos are not available right now.', videos: [] });
        }
      }
    }
    res.set('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400');
    return res.json({ channel: `https://www.youtube.com/channel/${CHANNEL_ID}`, videos: cache.videos });
  });
  return router;
}

export function resetVideoCache() {
  cache = { at: 0, videos: null };
}
