import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import PageHeader from '../components/PageHeader.jsx';
import { Columns, EmptyIssue, Lead, Masthead } from '../components/blog/Magazine.jsx';
import Spinner from '../components/Spinner.jsx';
import { api } from '../lib/api.js';
import { staticPosts, withStaticPosts } from '../content/posts.js';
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
      .then((data) => setResult({ key, status: 'ready', ...withStaticPosts(data, { tag, page }) }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        // Posts kept in the site's code still show when the database can't be reached.
        if (staticPosts.length) setResult({ key, status: 'ready', ...withStaticPosts({}, { tag, page }) });
        else setResult({ key, status: 'error', code: err.status, message: err.message });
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
          'Notes on Android, engineering and whatever I am learning, set like a front page.'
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
          <Masthead total={state.total} />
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
            <EmptyIssue tag={tag} />
          ) : page === 1 && !tag ? (
            <>
              <Lead post={state.posts[0]} />
              {state.posts.length > 1 && <Columns posts={state.posts.slice(1)} />}
            </>
          ) : (
            <Columns posts={state.posts} />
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
