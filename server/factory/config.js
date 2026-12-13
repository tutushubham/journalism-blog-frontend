// All four settings or none: they are kept in the environment so no private name is committed.
export function readConfig(env = process.env) {
  const token = (env.GITHUB_TOKEN || '').trim();
  const owner = (env.FACTORY_BOARD_OWNER || '').trim();
  const number = Number(env.FACTORY_BOARD_NUMBER);
  const repos = new Set(
    (env.FACTORY_REPOS || '')
      .split(',')
      .map((r) => r.trim())
      .filter((r) => /^[\w.-]+\/[\w.-]+$/.test(r)),
  );
  if (!token || !owner || !Number.isInteger(number) || number < 1 || repos.size === 0) return null;
  return { token, owner, number, repos };
}
