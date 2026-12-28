import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readerId } from './reader.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}

test('a browser keeps the same reader id', () => {
  const s = fakeStorage();
  const a = readerId(s);
  assert.match(a, /^[A-Za-z0-9-]{16,64}$/);
  assert.equal(readerId(s), a);
});

test('blocked storage still gives an id for the visit', () => {
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const a = readerId(blocked);
  assert.ok(a);
  assert.equal(readerId(blocked), a);
});
