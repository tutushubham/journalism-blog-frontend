// Shared by the tests: an in-memory attempt store and a way to call the app over HTTP.
export function memoryStore() {
  const hits = new Map();
  return {
    async hit(key) {
      hits.set(key, (hits.get(key) || 0) + 1);
      return hits.get(key);
    },
    async clear(key) {
      hits.delete(key);
    },
  };
}

export async function serve(t, app) {
  const server = app.listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return async (path, { method = 'GET', body, headers = {} } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
}
