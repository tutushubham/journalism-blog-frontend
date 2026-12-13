import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, validatePostInput, HttpError } from './validate.js';

test('slugify makes clean addresses', () => {
  assert.equal(slugify('  Hello, World!  '), 'hello-world');
  assert.equal(slugify('Café --- Crème'), 'cafe-creme');
  assert.equal(slugify('---'), '');
});

test('validatePostInput trims, dedupes tags and builds a slug', () => {
  const out = validatePostInput({ title: ' My Post ', body: 'Hi', tags: 'Android, android , Kotlin' });
  assert.equal(out.title, 'My Post');
  assert.equal(out.slug, 'my-post');
  assert.deepEqual(out.tags, ['android', 'kotlin']);
  assert.equal(out.published, false);
});

test('validatePostInput rejects bad input', () => {
  assert.throws(() => validatePostInput({ body: 'x' }), HttpError);
  assert.throws(() => validatePostInput({ title: 'x', body: 'y', coverUrl: 'javascript:alert(1)' }), HttpError);
  assert.throws(() => validatePostInput({ title: '!!!', body: 'y' }), HttpError);
});
