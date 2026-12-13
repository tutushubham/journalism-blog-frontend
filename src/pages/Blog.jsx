import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import PageHeader from '../components/PageHeader.jsx';
import PostCard from '../components/PostCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

// Matches the page size on the server, so numbering carries on across pages.
const POSTS_PER_PAGE = 9;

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
      <PageHeader eyebrow="Blog" index="03" title={tag ? `#${tag}` : 'Writing'}>
        {tag ? (
          <Link to="/blog" className="link-line text-base text-fg">
            ← All posts
          </Link>
        ) : (
          'Notes on Android, engineering and whatever I am learning.'
        )}
      </PageHeader>

      {state.status === 'loading' && <Spinner />}

      {state.status === 'error' && (
        <p className="rounded-3xl border border-line p-6 text-muted">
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
                    className="inline-block rounded-full border border-line px-4 py-1.5 font-mono text-xs text-muted transition-colors hover:border-signal hover:text-fg"
                  >
                    #{t.tag} <span className="text-signal">{t.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {state.posts.length === 0 ? (
            <div className="border-y border-line py-16 text-center">
              <p className="font-serif text-4xl italic">{tag ? 'Nothing with this tag yet.' : 'The first post is on its way.'}</p>
              <p className="label mt-4">Check back soon</p>
            </div>
          ) : (
            <ul>
              {state.posts.map((p, i) => (
                <PostCard key={p.id} post={p} index={(state.page - 1) * POSTS_PER_PAGE + i} />
              ))}
            </ul>
          )}

          {state.pages > 1 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goTo(page - 1)}
                className="rounded-full border border-line px-5 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors hover:border-signal disabled:opacity-30"
              >
                Newer
              </button>
              <span className="label">
                Page {state.page} of {state.pages}
              </span>
              <button
                type="button"
                disabled={page >= state.pages}
                onClick={() => goTo(page + 1)}
                className="rounded-full border border-line px-5 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors hover:border-signal disabled:opacity-30"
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
