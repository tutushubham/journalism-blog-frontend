import { Link } from 'react-router';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="py-16 text-center">
      <p className="font-display text-6xl font-bold text-accent-500">404</p>
      <h1 className="font-display mt-4 text-2xl font-semibold text-stone-900 dark:text-stone-50">This page doesn&apos;t exist.</h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">The link may be old, or the page may have moved.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-stone-950 hover:bg-accent-400">
        Go home
      </Link>
    </div>
  );
}
