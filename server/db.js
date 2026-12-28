import pg from 'pg';

// Keep DATE columns as plain 2027-02-07 text, so no time zone can move them by a day.
pg.types.setTypeParser(1082, (v) => v);

let pool;
let schemaReady;

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function getPool() {
  if (!isDatabaseConfigured()) {
    const err = new Error('The database is not connected yet.');
    err.status = 503;
    throw err;
  }
  if (!pool) {
    const url = process.env.DATABASE_URL;
    const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    pool = new pg.Pool({
      connectionString: url,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      // Serverless functions each hold their own pool, so keep it small.
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return pool;
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    cover_url TEXT,
    tags TEXT[] NOT NULL DEFAULT '{}',
    published BOOLEAN NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    views INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS login_attempts (
    key TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- One row per browser that read a post for about 10 seconds, and per reader who clapped.
  -- reader is a hash of a random id kept in the reader's browser; no IP is stored.
  CREATE TABLE IF NOT EXISTS post_reads (
    slug TEXT NOT NULL,
    reader TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (slug, reader)
  );

  CREATE TABLE IF NOT EXISTS post_claps (
    slug TEXT NOT NULL,
    reader TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (slug, reader)
  );

  CREATE INDEX IF NOT EXISTS idx_login_attempts_key ON login_attempts (key);
  CREATE INDEX IF NOT EXISTS idx_posts_published ON posts (published, published_at DESC);
  CREATE INDEX IF NOT EXISTS idx_posts_tags ON posts USING GIN (tags);
`;

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(SCHEMA)
      .catch((err) => {
        schemaReady = undefined;
        throw err;
      });
  }
  return schemaReady;
}

export async function query(text, params = []) {
  await ensureSchema();
  return getPool().query(text, params);
}

// Runs fn(client) inside one transaction on a single connection.
export async function withTransaction(fn) {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
