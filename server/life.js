import express from 'express';
import { query, withTransaction, isDatabaseConfigured } from './db.js';
import { HttpError } from './validate.js';
import { requireAuth } from './auth.js';
import { defaultLife, LIFE_SECTIONS } from '../shared/life.js';

// The Life page reads from the life_items table. The table is created and filled with the
// starting list only when the owner first saves from /admin/life, so nothing is written to the
// database just by visiting the site (preview and production share one database).

const TABLE = `
  CREATE TABLE IF NOT EXISTS life_items (
    id SERIAL PRIMARY KEY,
    section TEXT NOT NULL,
    title TEXT NOT NULL,
    date DATE,
    place TEXT NOT NULL DEFAULT '',
    stat TEXT NOT NULL DEFAULT '',
    result TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    link TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '',
    sort INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS idx_life_section ON life_items (section, sort, date);
`;

const URL_RE = /^https:\/\/[^\s]+$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function text(value, field, max, required = false) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be text.`);
  const v = value.trim();
  if (required && !v) throw new HttpError(400, `${field} is required.`);
  if (v.length > max) throw new HttpError(400, `${field} must be at most ${max} characters.`);
  return v;
}

export function validateLifeInput(body = {}) {
  const section = text(body.section, 'Section', 20, true);
  if (!LIFE_SECTIONS.includes(section)) {
    throw new HttpError(400, `Section must be one of: ${LIFE_SECTIONS.join(', ')}.`);
  }
  const date = text(body.date, 'Date', 10);
  if (date && (!DATE_RE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)))) {
    throw new HttpError(400, 'Date must look like 2027-02-07.');
  }
  const link = text(body.link, 'Link', 1000);
  const imageUrl = text(body.imageUrl, 'Image URL', 1000);
  if (link && !URL_RE.test(link)) throw new HttpError(400, 'Link must start with https://');
  if (imageUrl && !URL_RE.test(imageUrl)) throw new HttpError(400, 'Image URL must start with https://');
  const sort = Number.parseInt(body.sort ?? 0, 10);
  return {
    section,
    title: text(body.title, 'Title', 120, true),
    date: date || null,
    place: text(body.place, 'Place', 120),
    stat: text(body.stat, 'Stat', 60),
    result: text(body.result, 'Result', 60),
    note: text(body.note, 'Note', 600),
    link,
    imageUrl,
    sort: Number.isFinite(sort) ? Math.max(-1000, Math.min(1000, sort)) : 0,
  };
}

function toItem(row) {
  const d = row.date instanceof Date ? row.date.toISOString().slice(0, 10) : row.date || '';
  return {
    id: row.id,
    section: row.section,
    title: row.title,
    date: d,
    place: row.place,
    stat: row.stat,
    result: row.result,
    note: row.note,
    link: row.link,
    imageUrl: row.image_url,
    sort: row.sort,
  };
}

const ORDER = 'ORDER BY section, sort, date NULLS LAST, id';

async function readItems() {
  try {
    const { rows } = await query(`SELECT * FROM life_items ${ORDER}`);
    return { items: rows.map(toItem), source: 'database' };
  } catch (err) {
    // 42P01: the table does not exist yet because the owner has never saved.
    if (err.code === '42P01') {
      return { items: defaultLife.map((d, i) => ({ id: null, sort: i, ...d })), source: 'defaults' };
    }
    throw err;
  }
}

// Creates the table and copies the starting list in, the first time the owner saves.
async function ensureTable(client) {
  const exists = await client.query("SELECT to_regclass('public.life_items') AS t");
  if (exists.rows[0].t) return;
  await client.query(TABLE);
  for (const [i, d] of defaultLife.entries()) {
    const v = validateLifeInput({ ...d, sort: i });
    await client.query(
      `INSERT INTO life_items (section, title, date, place, stat, result, note, link, image_url, sort)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [v.section, v.title, v.date, v.place, v.stat, v.result, v.note, v.link, v.imageUrl, v.sort],
    );
  }
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function lifeRouter() {
  const router = express.Router();

  router.get('/life', wrap(async (_req, res) => {
    if (!isDatabaseConfigured()) {
      return res.json({ items: defaultLife.map((d, i) => ({ id: null, sort: i, ...d })), source: 'defaults' });
    }
    res.json(await readItems());
  }));

  const admin = express.Router();
  admin.use(requireAuth);

  admin.post('/life', wrap(async (req, res) => {
    const v = validateLifeInput(req.body);
    const row = await withTransaction(async (client) => {
      await ensureTable(client);
      const { rows } = await client.query(
        `INSERT INTO life_items (section, title, date, place, stat, result, note, link, image_url, sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [v.section, v.title, v.date, v.place, v.stat, v.result, v.note, v.link, v.imageUrl, v.sort],
      );
      return rows[0];
    });
    res.status(201).json({ item: toItem(row) });
  }));

  admin.put('/life/:id', wrap(async (req, res) => {
    const id = Number(req.params.id) || 0;
    const v = validateLifeInput(req.body);
    const row = await withTransaction(async (client) => {
      await ensureTable(client);
      const { rows } = await client.query(
        `UPDATE life_items SET section=$1, title=$2, date=$3, place=$4, stat=$5, result=$6,
           note=$7, link=$8, image_url=$9, sort=$10, updated_at=now()
         WHERE id=$11 RETURNING *`,
        [v.section, v.title, v.date, v.place, v.stat, v.result, v.note, v.link, v.imageUrl, v.sort, id],
      );
      return rows[0];
    });
    if (!row) throw new HttpError(404, 'Item not found.');
    res.json({ item: toItem(row) });
  }));

  admin.delete('/life/:id', wrap(async (req, res) => {
    const id = Number(req.params.id) || 0;
    const count = await withTransaction(async (client) => {
      await ensureTable(client);
      const r = await client.query('DELETE FROM life_items WHERE id=$1', [id]);
      return r.rowCount;
    });
    if (!count) throw new HttpError(404, 'Item not found.');
    res.status(204).end();
  }));

  // Turns the starting list into real rows, so each one gets an id and can be edited.
  admin.post('/life/start', wrap(async (_req, res) => {
    await withTransaction(ensureTable);
    res.json(await readItems());
  }));

  router.use('/admin', admin);
  return router;
}
