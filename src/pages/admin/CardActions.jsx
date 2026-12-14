import { useState } from 'react';
import Field, { inputClass } from '../../components/Field.jsx';
import { api } from '../../lib/api.js';

const button = 'min-h-11 rounded-full border px-5 text-sm font-medium disabled:opacity-50';
const primary = `${button} border-fg bg-fg text-bg`;
const secondary = `${button} border-line text-fg`;
// The server asks for the password before a high-risk card goes anywhere else.
const PARKED = ['Backlog', 'Blocked', 'Approval Required'];

export default function CardActions({ card, path, onChange }) {
  const [note, setNote] = useState('');
  const [password, setPassword] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const waiting = card.status === 'Approval Required';
  const needsPassword = card.risk === 'high' && (waiting || (to !== '' && !PARKED.includes(to)));
  const targets = card.columns.filter((c) => c !== card.status);

  async function send(action, extra, done) {
    setBusy(true);
    setResult(null);
    try {
      const { card: next } = await api(path, {
        method: 'POST',
        auth: true,
        body: { action, password: password || undefined, ...extra },
      });
      onChange(next);
      if (action !== 'move') setNote('');
      setPassword('');
      setTo('');
      setResult({ ok: true, message: done });
    } catch (err) {
      setResult({ ok: false, message: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Actions" className="mt-10 space-y-4 rounded-2xl border border-line p-4">
      <Field label={waiting ? 'Note or reason' : 'Comment'} id="note" hint={waiting ? 'A reason is needed to reject.' : undefined}>
        <textarea id="note" rows={3} maxLength={5000} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
      </Field>
      {needsPassword && (
        <Field label="Your password" id="password" hint="Needed to approve or start a high-risk card.">
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </Field>
      )}
      <div className="flex flex-wrap gap-2">
        {waiting && (
          <>
            <button type="button" disabled={busy} onClick={() => send('approve', { note }, 'Approved and moved to Ready.')} className={primary}>
              Approve
            </button>
            <button type="button" disabled={busy || !note.trim()} onClick={() => send('reject', { note }, 'Rejected and moved to Blocked.')} className={secondary}>
              Reject
            </button>
          </>
        )}
        <button type="button" disabled={busy || !note.trim()} onClick={() => send('comment', { note }, 'Comment added.')} className={secondary}>
          {waiting ? 'Comment only' : 'Comment'}
        </button>
      </div>
      {card.status !== 'Done' && targets.length > 0 && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <Field label="Move to" id="move">
              <select id="move" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass}>
                <option value="">Choose a column</option>
                {targets.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <button type="button" disabled={busy || !to} onClick={() => send('move', { from: card.status, to }, `Moved to ${to}.`)} className={secondary}>
            Move
          </button>
        </div>
      )}
      {result && (
        <p role={result.ok ? 'status' : 'alert'} className={result.ok ? 'text-sm text-muted' : 'text-sm text-red-600 dark:text-red-400'}>
          {result.message}
        </p>
      )}
    </section>
  );
}
