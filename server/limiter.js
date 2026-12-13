import { query } from './db.js';
import { HttpError } from './validate.js';

// Attempts are kept in Postgres because serverless instances do not share memory.
export function postgresStore(windowMinutes = 15) {
  return {
    async hit(key) {
      await query(`DELETE FROM login_attempts WHERE at < now() - make_interval(mins => $1)`, [windowMinutes]);
      await query('INSERT INTO login_attempts (key) VALUES ($1)', [key]);
      const { rows } = await query('SELECT COUNT(*)::int AS n FROM login_attempts WHERE key = $1', [key]);
      return rows[0].n;
    },
    async clear(key) {
      await query('DELETE FROM login_attempts WHERE key = $1', [key]);
    },
  };
}

// The attempt is counted before the password is checked, so guesses sent together cannot slip past.
export function createLimiter(store = postgresStore(), { max = 5 } = {}) {
  return {
    async attempt(key) {
      if ((await store.hit(key)) > max) {
        throw new HttpError(429, 'Too many attempts. Try again in 15 minutes.');
      }
    },
    clear: (key) => store.clear(key),
  };
}
