import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import PageHeader from '../components/PageHeader.jsx';
import PostCard from '../components/PostCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function Blog() {
  const { tag } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  useDocumentTitle(tag ? `#${tag}` : 'Blog');

  const key = `${tag || ''}|${page}`;
  const [result, setResult] = useState({ key: null });
  const state = result.key === key ? result : { status: 'loading' };

  useEffect(() => {
    const ctrl = new AbortController();
    const query = new URLSearchParams({ page: String(page) });
    if (tag) query.set('tag', tag);
    api(`/posts?${query}`, { signal: ctrl.signal })
      .then((data) => setResult({ key, status: 'ready', ...data }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ key, status: 'error', code: err.status, message: err.message });
      });
    return () => ctrl.abort();
  }, [key, page, tag]);

  const goTo = (p) => setParams(p > 1 ? { page: String(p) } : {});

  return (
    <>
      <PageHeader eyebrow="Blog" title={tag ? `Posts tagged #${tag}` : 'Writing'}>
        {tag ? (
          <Link to="/blog" className="text-base font-medium text-accent-600 hover:underline dark:text-accent-400">
            ← All posts
          </Link>
        ) : (
          'Notes on Android, engineering and whatever I am learning.'
        )}
      </PageHeader>

      {state.status === 'loading' && <Spinner />}

      {state.status === 'error' && (
        <p className="rounded-xl border border-stone-200 p-5 text-stone-600 dark:border-stone-800 dark:text-stone-400">
          {state.code === 503 ? 'The blog is being set up. Posts will show here soon.' : state.message}
        </p>
      )}

      {state.status === 'ready' && (
        <>
          {!tag && state.tags?.length > 0 && (
            <ul className="mb-8 flex flex-wrap gap-2" aria-label="Tags">
              {state.tags.map((t) => (
                <li key={t.tag}>
                  <Link
                    to={`/blog/tag/${encodeURIComponent(t.tag)}`}
                    className="inline-block rounded-full border border-stone-300 px-3 py-1 text-sm text-stone-700 hover:border-accent-500 hover:text-accent-600 dark:border-stone-700 dark:text-stone-300 dark:hover:text-accent-400"
                  >
                    #{t.tag} <span className="text-stone-400">{t.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {state.posts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-500 dark:border-stone-700">
              {tag ? 'No posts with this tag yet.' : 'No posts yet. The first one is on its way.'}
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {state.posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}

          {state.pages > 1 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goTo(page - 1)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm disabled:opacity-40 dark:border-stone-700"
              >
                Newer
              </button>
              <span className="text-sm text-stone-500">
                Page {state.page} of {state.pages}
              </span>
              <button
                type="button"
                disabled={page >= state.pages}
                onClick={() => goTo(page + 1)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm disabled:opacity-40 dark:border-stone-700"
              >
                Older
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
