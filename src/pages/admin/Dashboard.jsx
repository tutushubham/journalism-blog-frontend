import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner.jsx';
import { formatDate } from '../../components/PostCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { formatDateTime, isScheduled } from '../../lib/schedule.js';

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const [state, setState] = useState({ status: 'loading', posts: [] });

  const load = useCallback(() => {
    api('/admin/posts', { auth: true })
      .then(({ posts }) => setState({ status: 'ready', posts }))
      .catch((err) => setState({ status: 'error', posts: [], message: err.message }));
  }, []);

  useEffect(load, [load]);

  async function togglePublish(post) {
    try {
      // A scheduled post's button publishes it now; a live post's moves it back to drafts.
      await api(`/admin/posts/${post.id}`, { method: 'PATCH', auth: true, body: { published: !post.published || isScheduled(post) } });
      toast.success(post.published && !isScheduled(post) ? 'Moved back to drafts.' : 'Published.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function remove(post) {
    if (!window.confirm(`Delete "${post.title}"? This can't be undone.`)) return;
    try {
      await api(`/admin/posts/${post.id}`, { method: 'DELETE', auth: true });
      toast.success('Deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  const scheduled = state.posts.filter((p) => isScheduled(p)).length;
  const published = state.posts.filter((p) => p.published).length - scheduled;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-fg">Hi {user?.name || 'there'}</h1>
          {state.status === 'ready' && (
            <p className="mt-1 text-muted">
              {published} published, {scheduled} scheduled, {state.posts.length - published - scheduled} drafts.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/factory" className="link-line mr-2 text-sm">
            Factory
          </Link>
          <Link to="/admin/life" className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold">
            Edit Life page
          </Link>
          <Link to="/admin/new" className="rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-stone-950 hover:bg-accent-400">
            New post
          </Link>
        </div>
      </div>

      {state.status === 'loading' && <Spinner />}
      {state.status === 'error' && <p className="text-red-600 dark:text-red-400">{state.message}</p>}
      {state.status === 'ready' && state.posts.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">
          No posts yet. Write your first one.
        </p>
      )}
      {state.status === 'ready' && state.posts.length > 0 && (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
          {state.posts.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate font-medium text-fg">{p.title}</p>
                <p className="text-sm text-muted">
                  {isScheduled(p)
                    ? `Scheduled for ${formatDateTime(p.publishedAt)}`
                    : p.published
                      ? `Published ${formatDate(p.publishedAt)}`
                      : `Draft, updated ${formatDate(p.updatedAt)}`}{' '}
                  · {p.readers ?? 0} {p.readers === 1 ? 'view' : 'views'} · {p.claps ?? 0} {p.claps === 1 ? 'clap' : 'claps'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 text-sm">
                <Link to={`/blog/${p.slug}`} className="rounded-lg border border-line px-3 py-1.5">
                  View
                </Link>
                <Link to={`/admin/edit/${p.id}`} className="rounded-lg border border-line px-3 py-1.5">
                  Edit
                </Link>
                <button type="button" onClick={() => togglePublish(p)} className="rounded-lg border border-line px-3 py-1.5">
                  {isScheduled(p) ? 'Publish now' : p.published ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => remove(p)} className="rounded-lg border border-red-300 px-3 py-1.5 text-red-600 dark:border-red-900 dark:text-red-400">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
