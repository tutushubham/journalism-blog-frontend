// The calculator's sums, kept apart from its screen so they can be tested on their own.
// A sum is a list of parts, such as ['12', '×', '−3'], so nothing typed is ever run as code.

export const OPERATORS = ['+', '−', '×', '÷'];
const MAX_DIGITS = 12;

export const empty = { parts: [], answer: null, error: '' };

const isOperator = (part) => OPERATORS.includes(part);
const last = (list) => list[list.length - 1];
// A minus on its own at the start is the sign of the first number, not a sum.
const isSign = (parts) => parts.length === 1 && parts[0] === '−';
// Very large and very small answers come back as 1e+24, which can't be edited digit by digit.
const isShort = (part) => part.includes('e');
const toNumber = (part) => Number(part.replace('−', '-'));

// Twelve significant digits hide rounding noise, so 0.1 + 0.2 shows 0.3.
const format = (n) => String(Number(n.toPrecision(MAX_DIGITS))).replace(/^-/, '−');

function apply(a, op, b) {
  if (op === '+') return a + b;
  if (op === '−') return a - b;
  if (op === '×') return a * b;
  return a / b;
}

// Multiplies and divides first, then adds and subtracts, each from left to right.
function evaluate(parts) {
  const sums = [toNumber(parts[0])];
  const ops = [];
  for (let i = 1; i < parts.length; i += 2) {
    const n = toNumber(parts[i + 1]);
    if (parts[i] === '×' || parts[i] === '÷') sums.push(apply(sums.pop(), parts[i], n));
    else {
      ops.push(parts[i]);
      sums.push(n);
    }
  }
  return ops.reduce((total, op, i) => apply(total, op, sums[i + 1]), sums[0]);
}

function typeNumber(parts, key) {
  const current = last(parts);
  const start = key === '.' ? '0.' : key;
  if (isSign(parts)) return [`−${start}`];
  if (current === undefined || isOperator(current)) return [...parts, start];
  if (isShort(current) || (key === '.' && current.includes('.'))) return parts;
  if (key !== '.' && current.replace(/\D/g, '').length >= MAX_DIGITS) return parts;
  const isZero = current === '0' || current === '−0';
  return [...parts.slice(0, -1), isZero && key !== '.' ? current.replace('0', key) : current + key];
}

// A minus at the very start makes the first number negative. Anywhere else, a second sign replaces the first.
function typeOperator(parts, op) {
  const current = last(parts);
  if (current === undefined) return op === '−' ? ['−'] : parts;
  if (isSign(parts)) return parts;
  if (isOperator(current)) return [...parts.slice(0, -1), op];
  return [...parts, op];
}

function equals(state) {
  const { parts } = state;
  if (!parts.length || isOperator(last(parts))) return state;
  const value = evaluate(parts);
  if (Number.isNaN(value) || parts.some((p, i) => p === '÷' && toNumber(parts[i + 1]) === 0)) {
    return { ...state, error: "Can't divide by zero" };
  }
  if (!Number.isFinite(value)) return { ...state, error: 'Too big to show' };
  return { ...state, answer: format(value), error: '' };
}

// Takes the calculator and one key, and returns the calculator after that key.
export function press(state, key) {
  if (key === 'C') return empty;
  if (key === '=') return state.answer === null ? equals(state) : state;
  if (key === '⌫') {
    // After an answer, the first press goes back to the sum.
    if (state.answer !== null || state.error) return { ...state, answer: null, error: '' };
    const current = last(state.parts) ?? '';
    const shorter = isShort(current) ? '' : current.slice(0, -1);
    return { ...empty, parts: [...state.parts.slice(0, -1), ...(shorter ? [shorter] : [])] };
  }
  // After an answer, a sign carries on from it and a digit starts again.
  if (isOperator(key)) return { ...empty, parts: typeOperator(state.answer === null ? state.parts : [state.answer], key) };
  return { ...empty, parts: typeNumber(state.answer === null ? state.parts : [], key) };
}

const TYPED = { '-': '−', '*': '×', x: '×', '/': '÷', ',': '.', Enter: '=', Backspace: '⌫', Delete: 'C', c: 'C' };

// Turns a key on a keyboard into a key on the calculator, or null if it has none.
export function keyFor(typed) {
  if (/^[0-9.+=]$/.test(typed)) return typed;
  return TYPED[typed] ?? null;
}
