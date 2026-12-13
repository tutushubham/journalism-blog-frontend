import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { cleanTitle, parseFeed, resetVideoCache, videosRouter } from './videos.js';

const FEED = `<feed><title>Aquarius</title>
<entry><yt:videoId>WdhZ0SWnFNg</yt:videoId><title>Biking around Gurgaon | Harley Davidson X440 | Aquarius | IIIT</title>
<link rel="alternate" href="https://www.youtube.com/watch?v=WdhZ0SWnFNg"/><published>2024-12-28T21:10:59+00:00</published>
<media:statistics views="44"/></entry>
<entry><yt:videoId>xZw_hW9ao4s</yt:videoId><title>A tiny soul in a whole big world. #climbing #insta360</title>
<link rel="alternate" href="https://www.youtube.com/shorts/xZw_hW9ao4s"/><published>2024-06-23T21:51:52+00:00</published>
<media:statistics views="443"/></entry>
<entry><yt:videoId>bad id!</yt:videoId><title>x</title></entry>
</feed>`;

test('cleanTitle drops channel tags and hashtags', () => {
  assert.equal(cleanTitle('Celestia 2023 | Gajpal S G | Aquarius | IIIT Gwalior'), 'Celestia 2023 · Gajpal S G');
  assert.equal(cleanTitle('Pasoori &amp; more #cover'), 'Pasoori &amp; more');
  assert.equal(cleanTitle('In The End - Linkin Park | Neon Air Drumming | Cover | Aquarius IIIT'), 'In The End - Linkin Park · Neon Air Drumming · Cover');
});

test('parseFeed reads videos and spots shorts', () => {
  const v = parseFeed(FEED);
  assert.equal(v.length, 2);
  assert.deepEqual(v[0], { id: 'WdhZ0SWnFNg', title: 'Biking around Gurgaon · Harley Davidson X440', published: '2024-12-28T21:10:59+00:00', views: 44, short: false });
  assert.equal(v[1].short, true);
  assert.equal(v[1].title, 'A tiny soul in a whole big world.');
});

async function call(fetchImpl) {
  resetVideoCache();
  const app = express().use('/api', videosRouter({ fetchImpl }));
  const server = app.listen(0);
  const { port } = server.address();
  const r = await fetch(`http://127.0.0.1:${port}/api/videos`);
  const body = await r.json();
  server.close();
  return { status: r.status, body };
}

test('GET /videos returns parsed videos, or 502 when the feed fails', async () => {
  const ok = await call(async () => ({ ok: true, text: async () => FEED }));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.videos.length, 2);
  const bad = await call(async () => { throw new Error('offline'); });
  assert.equal(bad.status, 502);
  assert.deepEqual(bad.body.videos, []);
});
