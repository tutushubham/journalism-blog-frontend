import { useEffect, useRef, useState } from 'react';
import { draw } from './draw.js';
import { advance, HEIGHT, movePlayerTo, newGame, WIDTH, WIN } from './game.js';

// Paddle Pals: the 2019 canvas game, finished. The rules live in game.js; this file is the screen and the controls.

const KEYS = { ArrowUp: -1, w: -1, W: -1, ArrowDown: 1, s: 1, S: 1 };
const LONGEST_FRAME = 0.05; // seconds; a slow frame slows the game down instead of skipping ahead

const MESSAGE = {
  ready: { title: 'Ready?', action: 'Start' },
  paused: { title: 'Paused', action: 'Carry on' },
  player: { title: 'You win!', action: 'Play again' },
  pal: { title: 'The computer wins', action: 'Play again' },
};

export default function PaddlePals() {
  const canvas = useRef(null);
  const game = useRef(null);
  const [phase, setPhase] = useState('ready'); // ready, playing, paused, or who won: player or pal
  const [score, setScore] = useState({ player: 0, pal: 0 });
  const playing = phase === 'playing';

  // Sharp on any screen: the canvas gets as many pixels as it covers.
  useEffect(() => {
    game.current = newGame();
    const el = canvas.current;
    const fit = () => {
      const scale = (el.clientWidth / WIDTH) * window.devicePixelRatio;
      el.width = Math.round(WIDTH * scale);
      el.height = Math.round(HEIGHT * scale);
      const ctx = el.getContext('2d');
      ctx.scale(scale, scale);
      draw(ctx, game.current);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The game only runs, and only listens for keys, while it's being played.
  useEffect(() => {
    if (!playing) return undefined;
    const g = game.current;
    const ctx = canvas.current.getContext('2d');
    let held = 0;
    let before = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      const points = g.score.player + g.score.pal;
      advance(g, Math.min((now - before) / 1000, LONGEST_FRAME), held);
      before = now;
      draw(ctx, g);
      if (g.score.player + g.score.pal !== points) setScore({ ...g.score });
      if (g.winner) setPhase(g.winner);
      else frame = requestAnimationFrame(loop);
    });

    const down = (e) => {
      if (!KEYS[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); // the arrows would scroll the page
      held = KEYS[e.key];
    };
    const up = (e) => {
      if (KEYS[e.key] === held) held = 0;
    };
    const pause = () => setPhase('paused');
    const hidden = () => document.hidden && pause();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [playing]);

  const restart = () => {
    game.current = newGame();
    setScore(game.current.score);
    setPhase('playing');
  };
  const start = () => (phase === 'paused' || phase === 'ready' ? setPhase('playing') : restart());

  // Space starts and pauses, unless a button has the focus and will take it.
  useEffect(() => {
    const onSpace = (e) => {
      if (e.key !== ' ' || e.repeat || e.target.closest?.('a, button')) return;
      e.preventDefault();
      if (playing) setPhase('paused');
      else start();
    };
    window.addEventListener('keydown', onSpace);
    return () => window.removeEventListener('keydown', onSpace);
  });

  // The paddle follows a mouse, or a finger that started on the board even when it slides off.
  const follow = (e) => {
    if (!playing) return;
    const r = canvas.current.getBoundingClientRect();
    movePlayerTo(game.current, ((e.clientY - r.top) / r.height) * HEIGHT);
  };
  const grab = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    follow(e);
  };

  const message = MESSAGE[phase];
  return (
    <div>
      <p role="status" className="comic flex items-baseline justify-between px-2 py-2 text-3xl sm:text-4xl">
        <span>
          You <span className="text-signal">{score.player}</span>
        </span>
        <span className="font-mono text-xs text-muted">First to {WIN}</span>
        <span>
          <span className="text-signal">{score.pal}</span> Pal
        </span>
      </p>
      <div className="relative">
        <canvas
          ref={canvas}
          role="img"
          aria-label="The Paddle Pals board: your paddle is on the left, the computer's is on the right"
          onPointerDown={grab}
          onPointerMove={follow}
          className="block aspect-[4/3] w-full touch-none rounded-xl border-2 border-fg bg-[#0e0e0c]"
        />
        {message && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-14 rounded-xl bg-[#0e0e0c]/70 text-[#efebe3]">
            <p role="status" className="comic text-4xl sm:text-5xl">
              {message.title}
            </p>
            <button type="button" onClick={start} className="play-button">
              {message.action}
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-center pt-4">
        <button type="button" onClick={() => setPhase('paused')} disabled={!playing} className="play-button">
          Pause
        </button>
      </div>
    </div>
  );
}
