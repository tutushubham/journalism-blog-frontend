import { BALL, HEIGHT, PADDLE, WIDTH } from './game.js';

const INK = '#0e0e0c';
const PAPER = '#efebe3';
const SIGNAL = '#ff4d1c';

function dot(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function paddle(ctx, x, y) {
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(x, y, PADDLE.width, PADDLE.height, 6);
  ctx.fill();
}

// Draws one frame of Paddle Pals.
export function draw(ctx, { ball, player, pal }) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = 'rgb(239 235 227 / 0.35)';
  for (let y = 10; y < HEIGHT; y += 40) ctx.fillRect(WIDTH / 2 - 2, y, 4, 20);

  paddle(ctx, PADDLE.inset, player);
  paddle(ctx, WIDTH - PADDLE.inset - PADDLE.width, pal);

  // The ball looks where it's going.
  const look = Math.sign(ball.vx) * 2;
  dot(ctx, ball.x, ball.y, BALL, SIGNAL);
  for (const side of [-6, 6]) {
    dot(ctx, ball.x + side, ball.y - 3, 5, PAPER);
    dot(ctx, ball.x + side + look, ball.y - 3, 2.5, INK);
  }
}
