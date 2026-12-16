import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatValue, niceMax, parseChart } from './chart.js';

test('parseChart keeps labels, series and options', () => {
  const spec = parseChart('{"type":"line","title":"T","unit":"%","labels":["a","b"],"series":[{"name":"S","values":[1,2]}],"note":"Example"}');
  assert.equal(spec.type, 'line');
  assert.deepEqual(spec.labels, ['a', 'b']);
  assert.deepEqual(spec.series, [{ name: 'S', values: [1, 2] }]);
  assert.equal(spec.unit, '%');
  assert.equal(spec.note, 'Example');
});

test('parseChart defaults to bars and fills missing values with 0', () => {
  const spec = parseChart('{"labels":["a","b","c"],"series":[{"values":[5]}]}');
  assert.equal(spec.type, 'bar');
  assert.deepEqual(spec.series[0].values, [5, 0, 0]);
  assert.equal(spec.series[0].name, 'Series 1');
});

test('parseChart rejects bad input', () => {
  assert.throws(() => parseChart('not json'), /valid JSON/);
  assert.throws(() => parseChart('{"labels":[],"series":[]}'), /labels/);
  assert.throws(() => parseChart('{"labels":["a"],"series":[{"values":["x"]}]}'), /labels/);
});

test('formatValue adds units', () => {
  assert.equal(formatValue(12, 'min'), '12 min');
  assert.equal(formatValue(2.25, '%'), '2.3%');
  assert.equal(formatValue(3, ''), '3');
});

test('niceMax gives round gridline steps', () => {
  assert.equal(niceMax(24), 40);
  assert.equal(niceMax(13), 20);
  assert.equal(niceMax(100), 100);
  assert.equal(niceMax(0), 4);
});
