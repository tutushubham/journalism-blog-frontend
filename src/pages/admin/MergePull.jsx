import { useState } from 'react';
import { api } from '../../lib/api.js';

const button = 'min-h-11 rounded-full border px-5 text-sm font-medium disabled:opacity-50';

// Asks the server whether this pull request can be merged, then merges the version it was shown.
export default function MergePull({ repo, number, onMerged }) {
  const path = `/admin/factory/pulls/${repo}/${number}`;
  const [pull, setPull] = useState(null);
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

  const merge = () =>
    run(async () => {
      await api(`${path}/merge`, { method: 'POST', auth: true, body: { head: pull.head } });
      onMerged();
    });

  return (
    <div className="px-4 pb-4">
      {!pull || pull.blocker ? (
        <button type="button" disabled={busy} onClick={look} className={`${button} border-line`}>
          {pull ? 'Check again' : 'Merge…'}
        </button>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-muted">
            {pull.ci}. Version <span className="font-mono">{pull.head.slice(0, 7)}</span>.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={merge} className={`${button} border-fg bg-fg text-bg`}>
              Squash and merge
            </button>
            <button type="button" disabled={busy} onClick={look} className={`${button} border-line`}>
              Check again
            </button>
          </div>
        </div>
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
