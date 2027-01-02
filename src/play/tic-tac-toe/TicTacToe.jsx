import { useEffect, useRef, useState } from 'react';
// Made from java/…/Rules.java, so the browser runs the Java rules. Change the Java, not this file.
import { isTie, pickSquare, place, winningLine } from './rules.js';

const EMPTY = '.........';
const THINKING = 500; // milliseconds before the computer answers, so its move can be seen
const MOVES = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

// X goes first, so X has the turn whenever the two have the same number of pieces.
const turnOf = (board) => (board.split('X').length === board.split('O').length ? 'X' : 'O');

function Piece({ piece }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full" fill="none" strokeWidth="15" strokeLinecap="round">
      {piece === 'X' && <path d="M27 28q24 20 45 45M74 26Q48 48 28 75" stroke="#0e0e0c" />}
      {piece === 'O' && <path d="M52 24c-38 0-38 52 0 52s36-54-4-51" stroke="#ff4d1c" />}
    </svg>
  );
}

function statusOf(board, line, alone) {
  const turn = turnOf(board);
  if (line) {
    const winner = board[line[0]];
    if (!alone) return `${winner} wins!`;
    return winner === 'X' ? 'You win!' : 'The computer wins';
  }
  if (isTie(board)) return "It's a tie";
  if (!alone) return `${turn}'s turn`;
  return turn === 'X' ? 'Your turn' : 'Thinking…';
}

export default function TicTacToe() {
  const [board, setBoard] = useState(EMPTY);
  const [alone, setAlone] = useState(true); // against the computer, which plays O
  const [focus, setFocus] = useState(4);
  const squares = useRef([]);

  const line = winningLine(board);
  const over = Boolean(line) || isTie(board);
  const computersTurn = alone && !over && turnOf(board) === 'O';

  useEffect(() => {
    if (!computersTurn) return undefined;
    const id = setTimeout(() => setBoard(place(board, pickSquare(board, 'O'), 'O')), THINKING);
    return () => clearTimeout(id);
  }, [board, computersTurn]);

  const play = (i) => {
    if (board[i] !== '.' || over || computersTurn) return;
    setBoard(place(board, i, turnOf(board)));
  };

  // The board is one stop for Tab; the arrow keys move around inside it.
  const onKeyDown = (e, i) => {
    const move = MOVES[e.key];
    if (!move) return;
    e.preventDefault();
    const row = Math.min(Math.max(Math.floor(i / 3) + move[0], 0), 2);
    const column = Math.min(Math.max((i % 3) + move[1], 0), 2);
    setFocus(row * 3 + column);
    squares.current[row * 3 + column].focus();
  };

  const choose = (withComputer) => {
    setAlone(withComputer);
    setBoard(EMPTY);
  };

  return (
    <div>
      <div role="group" aria-label="Who plays" className="mb-4 flex flex-wrap gap-2">
        {[
          [true, 'Play the computer'],
          [false, 'Two players'],
        ].map(([value, label]) => (
          <button key={label} type="button" aria-pressed={alone === value} onClick={() => choose(value)} className="play-button play-button-paper">
            {label}
          </button>
        ))}
      </div>

      <div className="relative">
        {/* The hand-drawn lines sit under the squares. */}
        <svg viewBox="0 0 300 300" aria-hidden="true" className="absolute inset-0 size-full" fill="none" stroke="#0e0e0c" strokeWidth="6" strokeLinecap="round">
          <path d="M101 12q-4 130 2 276M200 10q5 140-2 278M12 101q140 5 276-2M10 200q130-5 278 3" />
        </svg>
        <div role="group" aria-label="Board" className="relative grid aspect-square grid-cols-3">
          {[...board].map((piece, i) => (
            <button
              key={i}
              type="button"
              ref={(el) => {
                squares.current[i] = el;
              }}
              tabIndex={i === focus ? 0 : -1}
              aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}, ${piece === '.' ? 'empty' : piece}`}
              aria-disabled={piece !== '.' || over || computersTurn}
              onClick={() => play(i)}
              onFocus={() => setFocus(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`m-[6%] rounded-xl transition-opacity ${over && !line?.includes(i) ? 'opacity-35' : ''} ${piece === '.' && !over && !computersTurn ? 'hover:bg-[#ff4d1c]/15' : 'cursor-default'}`}
            >
              <Piece piece={piece} />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p role="status" className="brush text-2xl">
          {statusOf(board, line, alone)}
        </p>
        <button type="button" onClick={() => setBoard(EMPTY)} className="play-button play-button-paper">
          New game
        </button>
      </div>
    </div>
  );
}
