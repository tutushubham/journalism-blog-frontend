export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function slugify(input) {
  return String(input)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const URL_RE = /^https:\/\/[^\s]+$/i;

function cleanString(value, { field, max, required = false }) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be text.`);
  const trimmed = value.trim();
  if (required && !trimmed) throw new HttpError(400, `${field} is required.`);
  if (trimmed.length > max) throw new HttpError(400, `${field} must be at most ${max} characters.`);
  return trimmed;
}

export function validatePostInput(body = {}) {
  const title = cleanString(body.title, { field: 'Title', max: 200, required: true });
  const postBody = cleanString(body.body, { field: 'Body', max: 200_000, required: true });
  const excerpt = cleanString(body.excerpt, { field: 'Excerpt', max: 500 });
  const coverUrl = cleanString(body.coverUrl, { field: 'Cover image URL', max: 1000 });
  if (coverUrl && !URL_RE.test(coverUrl)) {
    throw new HttpError(400, 'Cover image URL must start with https://');
  }

  let tags = body.tags ?? [];
  if (typeof tags === 'string') tags = tags.split(',');
  if (!Array.isArray(tags)) throw new HttpError(400, 'Tags must be a list.');
  tags = [...new Set(tags.map((t) => slugify(t)).filter(Boolean))].slice(0, 10);

  let publishAt = null;
  if (body.publishAt !== undefined && body.publishAt !== null && body.publishAt !== '') {
    if (typeof body.publishAt !== 'string') throw new HttpError(400, 'Publish time must be a date and time.');
    const when = new Date(body.publishAt);
    if (Number.isNaN(when.getTime())) throw new HttpError(400, 'Publish time must be a date and time.');
    publishAt = when.toISOString();
  }

  const slug = body.slug ? slugify(body.slug) : slugify(title);
  if (!slug) throw new HttpError(400, 'The title needs at least one letter or number.');

  return {
    title,
    body: postBody,
    excerpt,
    coverUrl: coverUrl || null,
    tags,
    slug,
    published: Boolean(body.published),
    // Only used when published is true. A time in the future schedules the post.
    publishAt,
  };
}
