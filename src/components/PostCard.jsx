import { Link } from 'react-router';
import { format } from 'date-fns';

export function formatDate(value) {
  return value ? format(new Date(value), 'd MMM yyyy') : '';
}

export default function PostCard({ post }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg dark:border-stone-800 dark:bg-stone-900">
      {post.coverUrl && (
        <img src={post.coverUrl} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <time dateTime={post.publishedAt} className="text-xs font-medium uppercase tracking-wide text-stone-500">
          {formatDate(post.publishedAt)}
        </time>
        <h3 className="font-display text-lg font-semibold leading-snug text-stone-900 dark:text-stone-50">
          <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            <span className="relative">{post.title}</span>
          </Link>
        </h3>
        {post.excerpt && <p className="line-clamp-3 text-sm text-stone-600 dark:text-stone-400">{post.excerpt}</p>}
        {post.tags?.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-2 pt-2">
            {post.tags.slice(0, 4).map((t) => (
              <li key={t} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                #{t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
