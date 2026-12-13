import express from 'express';
import { readConfig } from './config.js';
import { createGraphql } from './github.js';
import { loadCard, loadOverview } from './board.js';
import { HttpError } from '../validate.js';

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Mounted behind requireAuth by the app.
export function factoryRouter({ config = readConfig(), graphql = config && createGraphql(config.token) } = {}) {
  const router = express.Router();

  router.get('/overview', wrap(async (_req, res) => {
    if (!config) return res.json({ configured: false });
    res.json({ configured: true, ...(await loadOverview(graphql, config)) });
  }));

  router.get('/cards/:owner/:repo/:number', wrap(async (req, res) => {
    if (!config) throw new HttpError(404, 'Card not found.');
    const { owner, repo, number } = req.params;
    res.json({ card: await loadCard(graphql, config, `${owner}/${repo}`, Number(number)) });
  }));

  return router;
}
