import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLifeInput } from './life.js';
import { defaultLife } from '../shared/life.js';

test('every starting Life item passes validation', () => {
  for (const item of defaultLife) assert.doesNotThrow(() => validateLifeInput(item));
});

test('Life input rejects bad sections, dates and links', () => {
  assert.throws(() => validateLifeInput({ section: 'gaming', title: 'x' }), /Section/);
  assert.throws(() => validateLifeInput({ section: 'running', title: 'x', date: '7 Feb' }), /Date/);
  assert.throws(() => validateLifeInput({ section: 'running', title: 'x', link: 'http://a.b' }), /https/);
  assert.throws(() => validateLifeInput({ section: 'running', title: '' }), /Title/);
});

test('Life input keeps a valid race', () => {
  const v = validateLifeInput({ section: 'running', title: ' Navy 10K ', date: '2027-02-07', sort: '3' });
  assert.equal(v.title, 'Navy 10K');
  assert.equal(v.date, '2027-02-07');
  assert.equal(v.sort, 3);
});
