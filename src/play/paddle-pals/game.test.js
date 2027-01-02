import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advance, BALL, HEIGHT, movePlayerTo, newGame, PADDLE, WIDTH, WIN } from './game.js';

const flat = () => 0.5; // serves the ball straight

test('the first ball heads for the player from the middle', () => {
  const g = newGame(flat);
  assert.equal(g.ball.x, WIDTH / 2);
  assert.ok(g.ball.vx < 0);
  assert.equal(g.ball.vy, 0);
});

test('a centred paddle sends the ball straight back', () => {
  const g = newGame(flat);
  advance(g, 1.5, 0, flat);
  assert.ok(g.ball.vx > 0);
  assert.ok(Math.abs(g.ball.vy) < 1);
  assert.deepEqual(g.score, { player: 0, pal: 0 });
});

test('a hit near the end of the paddle bends the ball', () => {
  const g = newGame(flat);
  movePlayerTo(g, HEIGHT / 2 - 40);
  advance(g, 1.3, 0, flat);
  assert.ok(g.ball.vx > 0);
  assert.ok(g.ball.vy > 300);
});

test('a miss scores once and serves again', () => {
  const g = newGame(flat);
  movePlayerTo(g, 0);
  advance(g, 1.5, 0, flat);
  assert.deepEqual(g.score, { player: 0, pal: 1 });
  assert.ok(g.ball.vx > 0);
  assert.ok(Math.abs(g.ball.x - WIDTH / 2) < 150);
});

test('the game stops at the winning score', () => {
  const g = newGame(flat);
  g.score.pal = WIN - 1;
  movePlayerTo(g, 0);
  advance(g, 60, 0, flat);
  assert.equal(g.winner, 'pal');
  assert.equal(g.score.pal, WIN);
});

test('paddles stay on the board', () => {
  const g = newGame(flat);
  movePlayerTo(g, -500);
  assert.equal(g.player, 0);
  movePlayerTo(g, 5000);
  assert.equal(g.player, HEIGHT - PADDLE.height);
  advance(g, 0.5, -1, flat);
  assert.ok(g.player < HEIGHT - PADDLE.height);
  advance(g, 2, -1, flat);
  assert.equal(g.player, 0);
});

test('the ball never leaves the top or bottom, and never passes through a paddle that is in its way', () => {
  let n = 0;
  const random = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647;
  const g = newGame(random);
  for (let i = 0; i < 20000; i += 1) {
    movePlayerTo(g, g.ball.y);
    advance(g, 1 / 60, 0, random);
    assert.ok(g.ball.y >= BALL && g.ball.y <= HEIGHT - BALL);
    if (g.winner) break;
  }
  assert.equal(g.score.pal, 0);
});

test('the computer can be beaten', () => {
  let n = 7;
  const random = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647;
  const g = newGame(random);
  for (let i = 0; i < 60 * 600 && !g.winner; i += 1) {
    movePlayerTo(g, g.ball.y - 45); // always hits with the lower end
    advance(g, 1 / 60, 0, random);
  }
  assert.equal(g.winner, 'player');
});
