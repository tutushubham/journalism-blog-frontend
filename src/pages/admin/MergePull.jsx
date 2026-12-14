import { useState } from 'react';
import { inputClass } from '../../components/Field.jsx';
import { api } from '../../lib/api.js';

const button = 'min-h-11 rounded-full border px-5 text-sm font-medium disabled:opacity-50';

// Asks the server whether this pull request can be merged, then merges the version it was shown.
export default function MergePull({ repo, number, onMerged }) {
  const path = `/admin/factory/pulls/${repo}/${number}`;
  const [pull, setPull] = useState(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(work) {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const look = () => run(async () => setPull((await api(path, { auth: true })).pull));

  const merge = (e) => {
    e.preventDefault();
    run(async () => {
      await api(`${path}/merge`, { method: 'POST', auth: true, body: { head: pull.head, password } });
      onMerged();
    });
  };

  return (
    <div className="px-4 pb-4">
      {!pull || pull.blocker ? (
        <button type="button" disabled={busy} onClick={look} className={`${button} border-line`}>
          {pull ? 'Check again' : 'Merge…'}
        </button>
      ) : (
        <form onSubmit={merge} className="space-y-2">
          <p className="text-sm text-muted">
            {pull.ci}. Version <span className="font-mono">{pull.head.slice(0, 7)}</span>.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="password"
              required
              autoComplete="current-password"
              aria-label="Your password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} max-w-60`}
            />
            <button type="submit" disabled={busy || !password} className={`${button} border-fg bg-fg text-bg`}>
              Squash and merge
            </button>
            <button type="button" disabled={busy} onClick={look} className={`${button} border-line`}>
              Check again
            </button>
          </div>
        </form>
      )}
      {pull?.blocker && <p className="mt-2 text-sm text-muted">{pull.blocker}</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
