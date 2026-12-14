import express from 'express';
import { readConfig } from './config.js';
import { createGraphql } from './github.js';
import { loadOverview, readCard } from './board.js';
import { actOnCard } from './actions.js';
import { lookAtPull, mergePull } from './pulls.js';
import { HttpError } from '../validate.js';

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Mounted behind requireAuth by the app.
export function factoryRouter({ config = readConfig(), graphql = config && createGraphql(config.token), confirm } = {}) {
  const router = express.Router();

  router.get('/overview', wrap(async (_req, res) => {
    if (!config) return res.json({ configured: false });
    res.json({ configured: true, ...(await loadOverview(graphql, config)) });
  }));

  router.get('/cards/:owner/:repo/:number', wrap(async (req, res) => {
    if (!config) throw new HttpError(404, 'Card not found.');
    const { owner, repo, number } = req.params;
    res.json({ card: (await readCard(graphql, config, `${owner}/${repo}`, Number(number))).card });
  }));

  router.post('/cards/:owner/:repo/:number', wrap(async (req, res) => {
    if (!config) throw new HttpError(404, 'Card not found.');
    const { owner, repo, number } = req.params;
    const card = await actOnCard(
      graphql, config, `${owner}/${repo}`, Number(number), req.body || {},
      (password) => confirm(req, password),
    );
    res.json({ card });
  }));

  router.get('/pulls/:owner/:repo/:number', wrap(async (req, res) => {
    if (!config) throw new HttpError(404, 'Pull request not found.');
    const { owner, repo, number } = req.params;
    res.json({ pull: await lookAtPull(graphql, config, `${owner}/${repo}`, Number(number)) });
  }));

  router.post('/pulls/:owner/:repo/:number/merge', wrap(async (req, res) => {
    if (!config) throw new HttpError(404, 'Pull request not found.');
    const { owner, repo, number } = req.params;
    await mergePull(
      graphql, config, `${owner}/${repo}`, Number(number), req.body || {},
      (password) => confirm(req, password),
    );
    res.json({ merged: true });
  }));

  return router;
}
