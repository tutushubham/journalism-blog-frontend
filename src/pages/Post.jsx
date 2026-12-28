import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { motion, useScroll, useSpring } from 'motion/react';
import SplitText from '../components/motion/SplitText.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Spinner from '../components/Spinner.jsx';
import ScrollLine from '../components/ui/ScrollLine.jsx';
import { formatDate } from '../components/PostCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { readingMinutes, renderMarkdown } from '../lib/markdown.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { formatDateTime } from '../lib/schedule.js';
import NotFound from './NotFound.jsx';
import PostBody from '../components/blog/PostBody.jsx';
import { findStaticPost } from '../content/posts.js';
import Claps from '../components/blog/Claps.jsx';
import { useReactions } from '../lib/useReactions.js';

export default function Post() {
  const { slug } = useParams();
  const { user } = useAuth();
  const staticPost = findStaticPost(slug);
  const [result, setResult] = useState({ slug: null });
  const state = staticPost
    ? { status: 'ready', post: staticPost }
    : result.slug === slug
      ? result
      : { status: 'loading' };

  useEffect(() => {
    if (findStaticPost(slug)) return undefined;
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
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const bodyRef = useRef(null);
  // Drafts and scheduled posts have no reader numbers yet.
  const live = state.status === 'ready' && post.published && !post.scheduled;
  const { stats, toggleClap, busy } = useReactions(slug, { enabled: live, skipRead: Boolean(user) });

  if (state.status === 'loading') return <Spinner full />;
  if (state.status === 'error') {
    if (state.code === 404) return <NotFound />;
    return <p className="py-20 text-muted">{state.message}</p>;
  }

  return (
    <article className="mx-auto max-w-3xl pt-10 sm:pt-16">
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[59] h-1 origin-left bg-signal lg:hidden" style={{ scaleX: progress }} />
      <Link to="/blog" className="label link-line !text-fg">
        ← All posts
      </Link>
      {!post.published && (
        <p className="mt-6 rounded-2xl border border-signal px-4 py-2 text-sm">This is a draft. Only you can see it.</p>
      )}
      {post.scheduled && (
        <p className="mt-6 rounded-2xl border border-signal px-4 py-2 text-sm">
          Scheduled for {formatDateTime(post.publishedAt)}. Only you can see it until then.
        </p>
      )}
      <header className="mt-10 mb-12">
        <p className="label flex flex-wrap items-center gap-x-3">
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
          <span aria-hidden="true">·</span>
          <span>{readingMinutes(post.body)} min read</span>
          {stats && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {new Intl.NumberFormat('en').format(stats.views)} {stats.views === 1 ? 'view' : 'views'}
              </span>
            </>
          )}
          {user && !post.original && (
            <>
              <span aria-hidden="true">·</span>
              <Link to={`/admin/edit/${post.id}`} className="link-line text-signal">
                Edit
              </Link>
            </>
          )}
        </p>
        <SplitText
          as="h1"
          text={post.title}
          className="brush ink-shadow mt-5 block text-[clamp(2.2rem,6vw,4.6rem)] leading-[1.08]"
        />
        {post.excerpt && (
          <Reveal delay={0.3} as="p" className="mt-6 font-serif text-2xl leading-snug italic text-muted">
            {post.excerpt}
          </Reveal>
        )}
      </header>
      {post.original && (
        <p className="mb-12 rounded-2xl border border-line px-5 py-3 font-serif text-lg italic text-muted">
          This first appeared on{' '}
          <a href={post.original.url} target="_blank" rel="noopener noreferrer" className="link-line not-italic text-fg">
            {post.original.source}
          </a>{' '}
          on {formatDate(post.publishedAt)}.
        </p>
      )}
      {post.coverUrl && (
        <Reveal>
          <img src={post.coverUrl} alt="" className="mb-12 w-full rounded-3xl object-cover" />
        </Reveal>
      )}
      {/* On wide screens a line traces down the left of the post as you read. */}
      <div ref={bodyRef} className="relative">
        <ScrollLine target={bodyRef} offset={['start 40%', 'end 60%']} className="-left-10 hidden lg:block" />
        <PostBody html={html} />
      </div>
      {live && <Claps stats={stats} onToggle={toggleClap} busy={busy} />}
      {post.tags?.length > 0 && (
        <ul className="mt-16 flex flex-wrap gap-2 border-t border-line pt-6">
          {post.tags.map((t) => (
            <li key={t}>
              <Link
                to={`/blog/tag/${encodeURIComponent(t)}`}
                className="inline-block rounded-full border border-line px-4 py-1.5 font-mono text-xs text-muted transition-colors hover:border-signal hover:text-fg"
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
