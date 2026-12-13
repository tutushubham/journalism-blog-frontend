import { useState } from 'react';
import { Link } from 'react-router';
import Reveal from '../motion/Reveal.jsx';
import Spotlight from '../ui/Spotlight.jsx';
import { formatDate } from '../PostCard.jsx';

const today = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// The masthead across the top of the blog, like the front page of a paper.
export function Masthead({ total }) {
  const [now] = useState(() => new Date());
  return (
    <div className="mb-10 border-y-2 border-fg py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <span className="label !text-fg">{today.format(now)}</span>
        <span className="comic text-xl tracking-wide">The Tutu Times</span>
        <span className="label !text-fg">
          {total > 0 ? `${total} ${total === 1 ? 'story' : 'stories'} so far` : 'First issue in the works'}
        </span>
      </div>
    </div>
  );
}

function Tags({ tags }) {
  if (!tags?.length) return null;
  return (
    <span className="flex flex-wrap gap-2">
      {tags.slice(0, 3).map((t) => (
        <span key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.65rem] text-muted">
          #{t}
        </span>
      ))}
    </span>
  );
}

// The newest post, set large like a lead story.
export function Lead({ post }) {
  return (
    <Reveal>
      <Spotlight className="panel halftone overflow-hidden rounded-3xl bg-card">
        <Link to={`/blog/${post.slug}`} data-cursor="Read" className="group grid md:grid-cols-2">
          <div className="relative aspect-[16/10] border-b-2 border-fg bg-bg md:aspect-auto md:border-r-2 md:border-b-0">
            {post.coverUrl ? (
              <img src={post.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center p-8">
                <span aria-hidden="true" className="brush ink-shadow text-center text-[clamp(3rem,9vw,7rem)] leading-[1.02] text-signal">
                  {post.title.split(' ').slice(0, 2).join(' ')}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-5 p-6 sm:p-10">
            <p className="label">
              <span className="text-signal">Lead story</span> · {formatDate(post.publishedAt)}
            </p>
            <h2 className="brush text-[clamp(2rem,4.5vw,3.6rem)] leading-[1.05] transition-colors group-hover:text-signal">{post.title}</h2>
            {post.excerpt && <p className="font-serif text-xl leading-snug italic text-muted sm:text-2xl">{post.excerpt}</p>}
            <div className="mt-auto flex items-center justify-between gap-4">
              <Tags tags={post.tags} />
              <span className="label !text-fg">Read ↗</span>
            </div>
          </div>
        </Link>
      </Spotlight>
    </Reveal>
  );
}

// The rest of the posts in newspaper columns with thin rules between them.
export function Columns({ posts }) {
  return (
    <ul className="mt-10 columns-1 gap-10 [column-rule:1px_solid_var(--line)] sm:columns-2 lg:columns-3">
      {posts.map((p, i) => (
        <Reveal as="li" key={p.id} delay={Math.min(i, 5) * 0.04} className="mb-8 break-inside-avoid border-t-2 border-fg pt-4">
          <Link to={`/blog/${p.slug}`} data-cursor="Read" className="group block">
            {p.coverUrl && <img src={p.coverUrl} alt="" loading="lazy" className="mb-4 aspect-[16/10] w-full rounded-xl border-2 border-fg object-cover" />}
            <time dateTime={p.publishedAt} className="label">{formatDate(p.publishedAt)}</time>
            <h3 className="mt-2 font-display text-2xl leading-tight font-bold tracking-tight transition-colors group-hover:text-signal">{p.title}</h3>
            {p.excerpt && <p className="mt-2 text-muted">{p.excerpt}</p>}
            <div className="mt-3">
              <Tags tags={p.tags} />
            </div>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}

// Shown before the first post goes up: an empty front page waiting for its story.
export function EmptyIssue({ tag }) {
  return (
    <div className="panel halftone relative overflow-hidden rounded-3xl bg-card px-6 py-16 text-center sm:py-24">
      <p className="label">{tag ? `Nothing filed under #${tag}` : 'Stop the press'}</p>
      <p className="brush ink-shadow mx-auto mt-4 max-w-3xl text-[clamp(2.4rem,7vw,5.5rem)] leading-[1.05]">
        {tag ? 'No stories here yet.' : 'The first story is being written.'}
      </p>
      <p className="mx-auto mt-6 max-w-md font-serif text-xl italic text-muted">
        Notes on Android, engineering, running and the trails. Check back soon.
      </p>
    </div>
  );
}
