import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner.jsx';
import Field, { inputClass } from '../../components/Field.jsx';
import { api } from '../../lib/api.js';
import { SECTION_TITLES } from '../../lib/life.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';

const EMPTY = { section: 'running', title: '', date: '', place: '', stat: '', result: '', note: '', link: '', imageUrl: '', sort: 0 };

const HINTS = {
  stat: 'Distance for a race (21.1 km), height for a trek (2,934 m).',
  result: 'Finish time for a race, or a tag like Planned.',
  date: 'A race moves from Up next to Finished by itself the day after this date.',
};

function ItemForm({ initial, onSave, onCancel, saving }) {
  const [v, setV] = useState(initial);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const id = initial.id ?? 'new';
  const text = (k, label, type = 'text') => (
    <Field label={label} id={`${k}-${id}`} hint={HINTS[k]}>
      <input id={`${k}-${id}`} type={type} value={v[k] ?? ''} onChange={set(k)} className={inputClass} />
    </Field>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(v);
      }}
      className="grid gap-4 rounded-2xl border border-line bg-card p-4 sm:grid-cols-2"
    >
      <Field label="Chapter" id={`section-${id}`}>
        <select id={`section-${id}`} value={v.section} onChange={set('section')} className={inputClass}>
          {Object.entries(SECTION_TITLES).map(([k, t]) => (
            <option key={k} value={k}>{t}</option>
          ))}
        </select>
      </Field>
      {text('title', 'Title')}
      {text('date', 'Date', 'date')}
      {text('place', 'Place')}
      {text('stat', 'Distance or height')}
      {text('result', 'Result or tag')}
      {text('link', 'Link (https://). For food, an Instagram post or profile link shows the photos.', 'url')}
      {text('imageUrl', 'Photo URL (https://)', 'url')}
      <div className="sm:col-span-2">
        <Field label="Note" id={`note-${id}`}>
          <textarea id={`note-${id}`} rows={2} value={v.note} onChange={set('note')} className={inputClass} />
        </Field>
      </div>
      {text('sort', 'Order (lower shows first)', 'number')}
      <div className="flex items-end justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-2.5 text-sm">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-accent-400 disabled:opacity-60">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

export default function LifeEditor() {
  useDocumentTitle('Edit Life');
  const [state, setState] = useState({ status: 'loading', items: [], source: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api('/life')
      .then((d) => setState({ status: 'ready', items: d.items, source: d.source }))
      .catch((err) => setState({ status: 'error', items: [], message: err.message }));
  }, []);
  useEffect(load, [load]);

  const usingDefaults = state.source === 'defaults';

  async function start() {
    setSaving(true);
    try {
      const d = await api('/admin/life/start', { method: 'POST', auth: true });
      setState({ status: 'ready', items: d.items, source: d.source });
      toast.success('Your Life page is ready to edit.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function save(v) {
    setSaving(true);
    try {
      const body = { ...v, sort: Number(v.sort) || 0 };
      if (v.id) await api(`/admin/life/${v.id}`, { method: 'PUT', auth: true, body });
      else await api('/admin/life', { method: 'POST', auth: true, body });
      toast.success('Saved.');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"? This can't be undone.`)) return;
    try {
      await api(`/admin/life/${item.id}`, { method: 'DELETE', auth: true });
      toast.success('Deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/admin" className="text-sm text-muted hover:text-fg">← Dashboard</Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-fg">Life page</h1>
          <p className="mt-1 text-muted">Races, treks, music, food and videos. Changes show on /life straight away.</p>
        </div>
        {!usingDefaults && state.status === 'ready' && (
          <button type="button" onClick={() => setEditing({ ...EMPTY })} className="rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-accent-400">
            Add item
          </button>
        )}
      </div>

      {state.status === 'loading' && <Spinner />}
      {state.status === 'error' && <p className="text-red-600 dark:text-red-400">{state.message}</p>}

      {usingDefaults && (
        <div className="mb-6 rounded-2xl border border-dashed border-line p-5">
          <p className="text-fg">The page is showing its starting list. Press Start editing to save it to your database, then change anything.</p>
          <button type="button" onClick={start} disabled={saving} className="mt-4 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-accent-400 disabled:opacity-60">
            {saving ? 'Starting…' : 'Start editing'}
          </button>
        </div>
      )}

      {editing && !editing.id && (
        <div className="mb-6">
          <ItemForm initial={editing} onSave={save} onCancel={() => setEditing(null)} saving={saving} />
        </div>
      )}

      {state.status === 'ready' && (
        <ul className="space-y-3">
          {state.items.map((item, i) => (
            <li key={item.id ?? i}>
              {editing?.id && editing.id === item.id ? (
                <ItemForm initial={editing} onSave={save} onCancel={() => setEditing(null)} saving={saving} />
              ) : (
                <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="label">{SECTION_TITLES[item.section]}</p>
                    <p className="truncate font-medium text-fg">{item.title}</p>
                    <p className="text-sm text-muted">{[item.date, item.place, item.stat, item.result].filter(Boolean).join(' · ')}</p>
                  </div>
                  {!usingDefaults && (
                    <div className="flex shrink-0 gap-2 text-sm">
                      <button type="button" onClick={() => setEditing({ ...item })} className="rounded-lg border border-line px-3 py-1.5">
                        Edit
                      </button>
                      <button type="button" onClick={() => remove(item)} className="rounded-lg border border-red-300 px-3 py-1.5 text-red-600 dark:border-red-900 dark:text-red-400">
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
