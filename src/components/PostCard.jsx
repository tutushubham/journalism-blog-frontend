import { Link } from 'react-router';
import { format } from 'date-fns';

export function formatDate(value) {
  return value ? format(new Date(value), 'd MMM yyyy') : '';
}

// One post as a row in the editorial list: number, date, title and tags.
export default function PostCard({ post, index }) {
  return (
    <li className="border-t border-line last:border-b">
      <Link
        to={`/blog/${post.slug}`}
        data-cursor="Read"
        className="group grid gap-3 py-6 sm:grid-cols-[4rem_8rem_1fr_auto] sm:items-baseline sm:gap-6 sm:py-8"
      >
        <span className="hidden font-mono text-xs text-muted sm:block">{String(index + 1).padStart(2, '0')}</span>
        <time dateTime={post.publishedAt} className="label">
          {formatDate(post.publishedAt)}
        </time>
        <span>
          <span className="block font-display text-[clamp(1.6rem,3.6vw,3rem)] leading-[1] font-bold tracking-[-0.03em] transition-colors duration-300 group-hover:text-signal">
            {post.title}
          </span>
          {post.excerpt && <span className="mt-3 line-clamp-2 block max-w-2xl text-muted">{post.excerpt}</span>}
        </span>
        <span className="flex flex-wrap gap-2 sm:justify-end">
          {post.tags?.slice(0, 3).map((t) => (
            <span key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.65rem] text-muted">
              #{t}
            </span>
          ))}
        </span>
      </Link>
    </li>
  );
}
