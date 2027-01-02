import { test } from 'node:test';
import assert from 'node:assert/strict';
import { empty, keyFor, press } from './calculator.js';

const type = (keys, from = empty) => keys.split(' ').reduce(press, from);
const answer = (keys) => type(`${keys} =`).answer;

test('the four sums work, multiply included', () => {
  assert.equal(answer('7 + 2'), '9');
  assert.equal(answer('2 − 7'), '−5');
  assert.equal(answer('7 × 6'), '42');
  assert.equal(answer('9 ÷ 2'), '4.5');
});

test('multiply and divide come before add and subtract', () => {
  assert.equal(answer('2 + 3 × 4'), '14');
  assert.equal(answer('2 0 − 8 ÷ 4 − 1'), '17');
  assert.equal(answer('1 2 ÷ 3 × 2'), '8');
});

test('decimals come out clean', () => {
  assert.equal(answer('. 1 + . 2'), '0.3');
  assert.deepEqual(type('1 . 5 . 2').parts, ['1.52']);
  assert.equal(answer('5 . × 2'), '10');
});

test('zeros in front are dropped', () => {
  assert.deepEqual(type('0 0 7').parts, ['7']);
  assert.deepEqual(type('0 . 0 7').parts, ['0.07']);
});

test('a sum can start with a minus', () => {
  assert.equal(answer('− 3 + 5'), '2');
  assert.deepEqual(type('− . 5').parts, ['−0.5']);
  assert.deepEqual(type('− 0 5').parts, ['−5']);
  assert.deepEqual(type('− ×').parts, ['−']);
  assert.deepEqual(type('× 4').parts, ['4']);
});

test('a second sign replaces the first', () => {
  assert.equal(answer('8 + × 2'), '16');
});

test('a long sum adds up', () => {
  assert.equal(answer(Array(20).fill('1').join(' + ')), '20');
});

test('an unfinished sum waits', () => {
  assert.equal(answer('8 +'), null);
  assert.equal(type('=').answer, null);
  assert.equal(answer('−'), null);
});

test('dividing by zero says so, and the sum can be mended', () => {
  for (const sum of ['5 ÷ 0', '0 ÷ 0', '1 ÷ 0 × 0', '5 ÷ 0 . 0']) assert.equal(type(`${sum} =`).error, "Can't divide by zero");
  const mended = type('⌫ ⌫ 2 =', type('5 ÷ 0 ='));
  assert.equal(mended.error, '');
  assert.equal(mended.answer, '2.5');
});

test('after an answer, a sign carries on and a digit starts again', () => {
  assert.equal(type('× 1 0 =', type('2 + 3 =')).answer, '50');
  assert.deepEqual(type('7', type('2 + 3 =')).parts, ['7']);
  assert.equal(type('+ 1 =', type('2 − 7 =')).answer, '−4');
  assert.equal(type('=', type('2 + 3 =')).answer, '5');
});

test('delete goes back to the sum, then takes one key at a time', () => {
  const s = type('⌫', type('1 2 + 3 ='));
  assert.equal(s.answer, null);
  assert.deepEqual(s.parts, ['12', '+', '3']);
  assert.deepEqual(type('⌫ ⌫ ⌫', s).parts, ['1']);
  assert.deepEqual(type('⌫').parts, []);
  assert.deepEqual(type('⌫', type('− 3')).parts, ['−']);
  assert.deepEqual(type('C', s), empty);
});

test('long numbers stop growing and very large answers still show', () => {
  const nines = Array(20).fill('9').join(' ');
  assert.equal(type(nines).parts[0].length, 12);
  const big = type(`${nines} × ${nines} =`);
  assert.equal(big.answer, '9.99999999998e+23');
  assert.equal(type('+ 1 =', big).answer, '9.99999999998e+23');
  assert.deepEqual(type('+ ⌫ 5 ⌫', big).parts, []);
});

test('keyboard keys map to calculator keys', () => {
  assert.deepEqual(['7', '.', '+', '-', '*', '/', 'Enter', 'Backspace', 'Delete', ','].map(keyFor), ['7', '.', '+', '−', '×', '÷', '=', '⌫', 'C', '.']);
  assert.equal(keyFor('a'), null);
  assert.equal(keyFor('Tab'), null);
});
