import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTie, pickSquare, place, winningLine } from './rules.js';

const line = (board) => {
  const won = winningLine(board);
  return won && [...won];
};

test('every row, column and diagonal wins, for both players', () => {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  for (const player of ['X', 'O']) {
    for (const l of lines) {
      const board = l.reduce((b, i) => place(b, i, player), '.........');
      assert.deepEqual(line(board), l);
    }
  }
});

test('two in a row, or a mixed row, does not win', () => {
  assert.equal(line('.........'), null);
  assert.equal(line('XX.OO....'), null);
  assert.equal(line('XOXXOOOXX'), null);
});

test('a full board with no winner is a tie, and a last-square win is not', () => {
  assert.equal(isTie('XOXXOOOXX'), true);
  assert.equal(isTie('XOXXOOOX.'), false);
  assert.equal(isTie('XOXOXOXOX'), false);
});

test('the computer wins when it can, before it blocks', () => {
  assert.equal(pickSquare('XX.OO.X..', 'O'), 5);
});

test('the computer blocks a line that is about to win', () => {
  assert.equal(pickSquare('XX..O....', 'O'), 2);
  assert.equal(pickSquare('X...X...O', 'O'), 2);
});

test('the computer takes the centre, then a corner', () => {
  assert.equal(pickSquare('X........', 'O'), 4);
  assert.equal(pickSquare('....X....', 'O'), 0);
});

test('the computer always picks an empty square until the board is full', () => {
  const play = (board) => {
    if (winningLine(board) || isTie(board)) return;
    for (let i = 0; i < 9; i += 1) {
      if (board[i] !== '.') continue;
      const mine = place(board, i, 'X');
      if (winningLine(mine) || isTie(mine)) continue;
      const pick = pickSquare(mine, 'O');
      assert.equal(mine[pick], '.');
      play(place(mine, pick, 'O'));
    }
  };
  play('.........');
  assert.equal(pickSquare('XOXXOOOXX', 'O'), -1);
});
