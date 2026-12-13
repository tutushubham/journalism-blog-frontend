import { HttpError } from '../validate.js';

// Errors carry only a fixed message, so nothing from the request or reply can leak into logs.
export function createGraphql(token, fetchImpl = fetch) {
  return async (query, variables = {}) => {
    let res;
    try {
      res = await fetchImpl('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'factory-dashboard' },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new HttpError(502, 'GitHub did not answer.');
    }
    if (res.status === 401) throw new HttpError(502, 'GitHub refused the token. It may have expired.');
    if (res.status === 403 || res.status === 429) throw new HttpError(502, 'GitHub is limiting requests. Try again shortly.');
    if (!res.ok) throw new HttpError(502, `GitHub returned an error (${res.status}).`);
    const { data, errors } = await res.json();
    if (errors?.length) {
      const scope = errors.some((e) => e.type === 'INSUFFICIENT_SCOPES');
      throw new HttpError(502, scope ? 'The GitHub token is missing a permission.' : 'GitHub could not answer that request.');
    }
    return data;
  };
}
