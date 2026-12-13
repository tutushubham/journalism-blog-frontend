import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({ gfm: true, breaks: false });

// Posts are written in Markdown. Raw HTML inside them is cleaned so a post can't run scripts.
export function renderMarkdown(source = '') {
  const html = marked.parse(source);
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

export function readingMinutes(source = '') {
  const words = source.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
