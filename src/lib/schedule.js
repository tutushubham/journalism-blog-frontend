// Helpers for scheduled posts. A post is scheduled when it is published
// with a publish time still ahead; readers see it only once that time comes.

export function isScheduled(post, now = new Date()) {
  return Boolean(post?.published && post.publishedAt && new Date(post.publishedAt) > now);
}

// A <input type="datetime-local"> value ("2027-01-03T22:00") in the browser's time zone.
export function toLocalInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// The ISO time to send for a datetime-local value, or null when it is empty or unreadable.
export function fromLocalInput(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}
