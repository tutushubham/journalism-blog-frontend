// The rules of Paddle Pals, with no drawing in them. Sizes are in the game's own units and speeds in units a second.
// The numbers come from the 2019 version, which moved a fixed step 30 times a second.

export const WIDTH = 800;
export const HEIGHT = 600;
export const PADDLE = { width: 16, height: 110, inset: 16 };
export const BALL = 18;
export const WIN = 10;

const BALL_SPEED = 330;
const SPIN = 10.5; // how much an off-centre hit bends the ball
const PAL_SPEED = 190; // the computer's paddle, slow enough to beat
const PAL_SLACK = 35; // it ignores small misses, so it doesn't shake
const PLAYER_SPEED = 620; // the player's paddle when it's moved with keys
const STEP = 1 / 120; // small steps, so a fast ball can't jump through a paddle

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const clampPaddle = (y) => clamp(y, 0, HEIGHT - PADDLE.height);

// The ball starts in the middle and heads for one side, a little up or down.
function serve(direction, random) {
  return { x: WIDTH / 2, y: HEIGHT / 2, vx: direction * BALL_SPEED, vy: (random() - 0.5) * 360 };
}

export function newGame(random = Math.random) {
  const middle = (HEIGHT - PADDLE.height) / 2;
  return { player: middle, pal: middle, ball: serve(-1, random), score: { player: 0, pal: 0 }, winner: null };
}

// Puts the middle of the player's paddle at y, kept inside the board.
export function movePlayerTo(game, y) {
  game.player = clampPaddle(y - PADDLE.height / 2);
}

function movePal(game, dt) {
  const gap = game.ball.y - (game.pal + PADDLE.height / 2);
  if (Math.abs(gap) > PAL_SLACK) game.pal = clampPaddle(game.pal + Math.sign(gap) * PAL_SPEED * dt);
}

// Sends the ball back if it has reached a paddle. Hitting near the paddle's end gives a steeper return.
function bounce(ball, paddleY, side) {
  const face = side === 'left' ? PADDLE.inset + PADDLE.width + BALL : WIDTH - PADDLE.inset - PADDLE.width - BALL;
  const coming = side === 'left' ? ball.vx < 0 : ball.vx > 0;
  const reached = side === 'left' ? ball.x <= face && ball.x > PADDLE.inset : ball.x >= face && ball.x < WIDTH - PADDLE.inset;
  const level = ball.y + BALL >= paddleY && ball.y - BALL <= paddleY + PADDLE.height;
  if (!coming || !reached || !level) return;
  ball.x = face;
  ball.vx = -ball.vx;
  ball.vy = (ball.y - (paddleY + PADDLE.height / 2)) * SPIN;
}

function score(game, who, random) {
  game.score[who] += 1;
  if (game.score[who] >= WIN) game.winner = who;
  // The next ball goes to whoever just won the point.
  game.ball = serve(who === 'player' ? -1 : 1, random);
}

function tick(game, dt, keys, random) {
  const { ball } = game;
  if (keys) game.player = clampPaddle(game.player + keys * PLAYER_SPEED * dt);
  movePal(game, dt);
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.y < BALL || ball.y > HEIGHT - BALL) {
    ball.y = clamp(ball.y, BALL, HEIGHT - BALL);
    ball.vy = -ball.vy;
  }
  bounce(ball, game.player, 'left');
  bounce(ball, game.pal, 'right');
  if (ball.x < -BALL) score(game, 'pal', random);
  else if (ball.x > WIDTH + BALL) score(game, 'player', random);
}

// Moves the game on by some seconds. keys is -1 while the up key is held, 1 for down and 0 for neither.
export function advance(game, seconds, keys = 0, random = Math.random) {
  for (let left = seconds; left > 1e-9 && !game.winner; left -= STEP) tick(game, Math.min(left, STEP), keys, random);
}
