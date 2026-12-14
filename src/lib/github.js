import { featuredRepos, repoNotes, site } from '../config/site.js';

const CACHE_KEY = 'site.repos.v2';
const CACHE_MS = 60 * 60 * 1000;

export function prettyName(name) {
  return repoNotes[name.toLowerCase()]?.title ?? name.replace(/[-_]+/g, ' ');
}

export function featuredRank(name) {
  const i = featuredRepos.findIndex((f) => f.toLowerCase() === name.toLowerCase());
  return i === -1 ? Infinity : i;
}

export function sortRepos(repos) {
  return [...repos].sort(
    (a, b) => featuredRank(a.name) - featuredRank(b.name) || new Date(b.pushed_at) - new Date(a.pushed_at),
  );
}

// GitHub allows 60 requests an hour without a key, so the list is kept for an hour in the browser.
export async function loadRepos(signal) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.repos;
  } catch {
    /* ignore a broken cache */
  }
  const res = await fetch(`https://api.github.com/users/${site.github}/repos?per_page=100&sort=pushed`, { signal });
  if (!res.ok) throw new Error(res.status === 403 ? 'GitHub is limiting requests right now.' : 'GitHub did not answer.');
  const repos = (await res.json())
    .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== `${site.github}.github.io`)
    .map(({ id, name, description, html_url, homepage, language, stargazers_count, pushed_at, created_at, topics }) => ({
      id,
      name,
      description: description || repoNotes[name.toLowerCase()]?.description || null,
      html_url, homepage, language, stargazers_count, pushed_at, created_at, topics,
    }));
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos }));
  } catch {
    /* storage full or blocked: carry on without the cache */
  }
  return repos;
}

// GitHub's own social preview picture for a repo. Public, no key needed.
export function ogImage(name) {
  return `https://opengraph.githubassets.com/1/${site.github}/${encodeURIComponent(name)}`;
}
