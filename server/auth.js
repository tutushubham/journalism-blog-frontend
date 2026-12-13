import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from './db.js';
import { HttpError } from './validate.js';

export const TOKEN_TTL = '1d';

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new HttpError(503, 'Login is not set up yet: JWT_SECRET is missing or too short.');
  }
  return value;
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email }, secret(), {
    expiresIn: TOKEN_TTL,
  });
}

export function publicUser(row) {
  return { id: row.id, email: row.email, name: row.name };
}

async function userFromRequest(req) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  let payload;
  try {
    payload = jwt.verify(token, secret());
  } catch {
    return null;
  }
  const { rows } = await query('SELECT id, email, name FROM users WHERE id = $1', [payload.sub]);
  return rows[0] || null;
}

export async function optionalAuth(req, _res, next) {
  try {
    req.user = await userFromRequest(req);
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(req, _res, next) {
  try {
    req.user = await userFromRequest(req);
    if (!req.user) throw new HttpError(401, 'Please log in.');
    next();
  } catch (err) {
    next(err);
  }
}

export async function setupNeeded() {
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM users');
  return rows[0].n === 0;
}

export async function createOwner({ email, password, name }) {
  const owner = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  if (!owner) throw new HttpError(503, 'Setup is closed: OWNER_EMAIL is not set.');
  if (!(await setupNeeded())) throw new HttpError(403, 'The owner account already exists.');
  const normalized = String(email || '').trim().toLowerCase();
  if (normalized !== owner) throw new HttpError(403, 'Only the site owner can set up this site.');
  if (typeof password !== 'string' || password.length < 12) {
    throw new HttpError(400, 'Use a password of at least 12 characters.');
  }
  const displayName = String(name || '').trim().slice(0, 100) || 'Owner';
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await query(
    'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id, email, name',
    [normalized, displayName, hash],
  );
  return rows[0];
}

// Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
let dummyHash;

export async function login({ email, password }) {
  const normalized = String(email || '').trim().toLowerCase();
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [normalized]);
  const user = rows[0];
  dummyHash ??= await bcrypt.hash('not-a-real-password', 12);
  const ok = await bcrypt.compare(String(password || ''), user ? user.password_hash : dummyHash);
  if (!user || !ok) throw new HttpError(401, 'That email and password do not match.');
  return user;
}
