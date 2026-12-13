import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import Field, { inputClass } from '../../components/Field.jsx';
import Spinner from '../../components/Spinner.jsx';
import { api } from '../../lib/api.js';
import { readingMinutes, renderMarkdown } from '../../lib/markdown.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';

const EMPTY = { title: '', slug: '', excerpt: '', coverUrl: '', tags: '', body: '', published: false };

function fromPost(p) {
  return {
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt || '',
    coverUrl: p.coverUrl || '',
    tags: (p.tags || []).join(', '),
    body: p.body || '',
    published: p.published,
  };
}

export default function Editor() {
  const { id } = useParams();
  const isNew = !id;
  useDocumentTitle(isNew ? 'New post' : 'Edit post');
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('write');

  useEffect(() => {
    if (isNew) return;
    api(`/admin/posts/${id}`, { auth: true })
      .then(({ post }) => setForm(fromPost(post)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const preview = useMemo(() => (tab === 'preview' ? renderMarkdown(form.body) : ''), [tab, form.body]);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function save(published) {
    setError('');
    setSaving(true);
    const body = { ...form, published };
    try {
      const { post } = isNew
        ? await api('/admin/posts', { method: 'POST', auth: true, body })
        : await api(`/admin/posts/${id}`, { method: 'PUT', auth: true, body });
      toast.success(published ? 'Published.' : 'Saved as a draft.');
      if (isNew) navigate(`/admin/edit/${post.id}`, { replace: true });
      else setForm(fromPost(post));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner full />;

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save(form.published);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-stone-50">{isNew ? 'New post' : 'Edit post'}</h1>
        <div className="flex gap-2">
          <button type="button" disabled={saving} onClick={() => save(false)} className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold disabled:opacity-60 dark:border-stone-700">
            Save draft
          </button>
          <button type="button" disabled={saving} onClick={() => save(true)} className="rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-accent-400 disabled:opacity-60">
            {form.published ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}

      <Field label="Title" id="title">
        <input id="title" required maxLength={200} value={form.title} onChange={set('title')} className={`${inputClass} text-lg`} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Link" id="slug" hint="Leave empty to make one from the title.">
          <input id="slug" value={form.slug} onChange={set('slug')} placeholder="my-first-post" className={inputClass} />
        </Field>
        <Field label="Tags" id="tags" hint="Separate with commas, up to 10.">
          <input id="tags" value={form.tags} onChange={set('tags')} placeholder="android, kotlin" className={inputClass} />
        </Field>
      </div>

      <Field label="Summary" id="excerpt" hint="One or two lines shown on the blog list.">
        <textarea id="excerpt" rows={2} maxLength={500} value={form.excerpt} onChange={set('excerpt')} className={inputClass} />
      </Field>

      <Field label="Cover image link" id="coverUrl" hint="Optional. Must start with https://">
        <input id="coverUrl" type="url" value={form.coverUrl} onChange={set('coverUrl')} placeholder="https://…" className={inputClass} />
      </Field>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <div role="tablist" className="flex gap-1 rounded-lg bg-stone-100 p-1 text-sm dark:bg-stone-800">
            {['write', 'preview'].map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1 capitalize ${tab === t ? 'bg-white shadow-sm dark:bg-stone-900' : 'text-stone-500'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <span className="text-xs text-stone-500">Markdown · {readingMinutes(form.body)} min read</span>
        </div>
        {tab === 'write' ? (
          <textarea
            id="body"
            aria-label="Post body"
            rows={22}
            value={form.body}
            onChange={set('body')}
            placeholder="Write in Markdown…"
            className={`${inputClass} font-mono text-sm leading-6`}
          />
        ) : (
          <div className="min-h-[24rem] rounded-xl border border-stone-300 bg-white p-6 dark:border-stone-700 dark:bg-stone-900">
            {form.body.trim() ? <div className="prose" dangerouslySetInnerHTML={{ __html: preview }} /> : <p className="text-stone-500">Nothing to preview yet.</p>}
          </div>
        )}
      </div>
    </form>
  );
}
