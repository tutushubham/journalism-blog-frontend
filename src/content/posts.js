// Posts that live in the site's code instead of the database, such as writing first published
// elsewhere. They show on the Blog page and on Home next to the posts from the database.
export const staticPosts = [
  {
    id: 'static-goibibo-internship',
    slug: 'sde-internship-experience-goibibo-tech',
    title: 'SDE Internship Experience Goibibo Tech',
    excerpt: 'My ride with Goibibo has been one worthwhile journey.',
    tags: ['android', 'internship', 'goibibo'],
    publishedAt: '2020-07-30T12:00:00+05:30',
    published: true,
    coverUrl: null,
    original: {
      source: 'Medium',
      url: 'https://medium.com/@tutushubham/sde-internship-experience-goibibo-tech-b8628e22bdac',
    },
    body: '',
  },
].filter((p) => p.body.trim());

export function findStaticPost(slug) {
  return staticPosts.find((p) => p.slug === slug) || null;
}

const byNewest = (a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);

// Adds the static posts to one page of posts from the server. They join the first page only,
// so a post never shows twice when you move between pages.
export function withStaticPosts(data, { tag = null, page = 1 } = {}) {
  const base = { posts: [], tags: [], page, pages: 1, total: 0, ...data };
  const matching = staticPosts.filter((p) => !tag || p.tags.includes(tag));
  const posts = page === 1 ? [...base.posts, ...matching].sort(byNewest) : base.posts;

  const counts = new Map(base.tags.map((t) => [t.tag, t.count]));
  for (const p of staticPosts) for (const t of p.tags) counts.set(t, (counts.get(t) || 0) + 1);
  const tags = [...counts].map(([t, count]) => ({ tag: t, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  return { ...base, posts, tags, total: base.total + matching.length };
}
