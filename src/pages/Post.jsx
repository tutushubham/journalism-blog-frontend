import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import Spinner from '../components/Spinner.jsx';
import { formatDate } from '../components/PostCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { readingMinutes, renderMarkdown } from '../lib/markdown.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import NotFound from './NotFound.jsx';

export default function Post() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState({ slug: null });
  const state = result.slug === slug ? result : { status: 'loading' };

  useEffect(() => {
    const ctrl = new AbortController();
    api(`/posts/${encodeURIComponent(slug)}`, { signal: ctrl.signal })
      .then(({ post }) => setResult({ slug, status: 'ready', post }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ slug, status: 'error', code: err.status, message: err.message });
      });
    return () => ctrl.abort();
  }, [slug]);

  const post = state.post;
  useDocumentTitle(post?.title);
  const html = useMemo(() => (post ? renderMarkdown(post.body) : ''), [post]);

  if (state.status === 'loading') return <Spinner full />;
  if (state.status === 'error') {
    if (state.code === 404) return <NotFound />;
    return <p className="text-stone-600 dark:text-stone-400">{state.message}</p>;
  }

  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/blog" className="text-sm font-medium text-accent-600 hover:underline dark:text-accent-400">
        ← All posts
      </Link>
      {!post.published && (
        <p className="mt-4 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
          This is a draft. Only you can see it.
        </p>
      )}
      <header className="mt-6 mb-8">
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          {post.title}
        </h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 text-sm text-stone-500">
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
          <span aria-hidden="true">·</span>
          <span>{readingMinutes(post.body)} min read</span>
          {user && (
            <>
              <span aria-hidden="true">·</span>
              <Link to={`/admin/edit/${post.id}`} className="font-medium text-accent-600 hover:underline dark:text-accent-400">
                Edit
              </Link>
            </>
          )}
        </p>
      </header>
      {post.coverUrl && <img src={post.coverUrl} alt="" className="mb-10 w-full rounded-2xl object-cover" />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {post.tags?.length > 0 && (
        <ul className="mt-12 flex flex-wrap gap-2 border-t border-stone-200 pt-6 dark:border-stone-800">
          {post.tags.map((t) => (
            <li key={t}>
              <Link
                to={`/blog/tag/${encodeURIComponent(t)}`}
                className="inline-block rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-700 hover:text-accent-600 dark:bg-stone-800 dark:text-stone-300"
              >
                #{t}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
