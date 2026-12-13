import PageHeader from '../components/PageHeader.jsx';
import { life } from '../config/site.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function Life() {
  useDocumentTitle('Life');
  return (
    <>
      <PageHeader eyebrow="Life" title="Away from the keyboard">
        The things that keep me going outside work. Each one has its own home, linked below.
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2">
        {life.map((item) => (
          <li key={item.title} className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">{item.title}</h2>
            <p className="mt-2 text-stone-600 dark:text-stone-400">{item.text}</p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
              {item.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-accent-600 hover:underline dark:text-accent-400">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}
