import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromLocalInput, isScheduled, toLocalInput } from './schedule.js';

test('isScheduled is true only for published posts with a time ahead', () => {
  const now = new Date('2026-12-22T12:00:00Z');
  assert.equal(isScheduled({ published: true, publishedAt: '2026-12-27T16:30:00Z' }, now), true);
  assert.equal(isScheduled({ published: true, publishedAt: '2026-12-20T16:30:00Z' }, now), false);
  assert.equal(isScheduled({ published: false, publishedAt: null }, now), false);
  assert.equal(isScheduled(null, now), false);
});

test('datetime-local values round-trip through ISO times', () => {
  const iso = fromLocalInput('2027-01-03T22:00');
  assert.equal(toLocalInput(iso), '2027-01-03T22:00');
  assert.equal(fromLocalInput(''), null);
  assert.equal(fromLocalInput('not a date'), null);
  assert.equal(toLocalInput(null), '');
});
