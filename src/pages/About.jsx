import PageHeader from '../components/PageHeader.jsx';
import { about, site } from '../config/site.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

function Block({ title, children }) {
  return (
    <section className="border-t border-stone-200 py-8 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-8 dark:border-stone-800">
      <h2 className="font-display mb-3 text-lg font-semibold text-stone-900 sm:mb-0 dark:text-stone-50">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function About() {
  useDocumentTitle('About');
  return (
    <>
      <PageHeader eyebrow="About" title={`I'm ${site.nickname}.`}>
        {site.intro}
      </PageHeader>

      <Block title="Work">
        <ul className="space-y-3">
          {about.now.map((r) => (
            <li key={`${r.title}-${r.place}`}>
              <p className="font-medium text-stone-900 dark:text-stone-100">{r.title}</p>
              <p className="text-stone-600 dark:text-stone-400">
                {r.place}
                {r.years ? ` · ${r.years}` : ''}
              </p>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Education">
        <ul className="space-y-3">
          {about.education.map((e) => (
            <li key={e.title}>
              <p className="font-medium text-stone-900 dark:text-stone-100">{e.title}</p>
              {e.detail && <p className="text-stone-600 dark:text-stone-400">{e.detail}</p>}
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Skills">
        <ul className="flex flex-wrap gap-2">
          {about.skills.map((s) => (
            <li key={s} className="rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-700 dark:bg-stone-800 dark:text-stone-300">
              {s}
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Say hello">
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-600 hover:underline dark:text-accent-400">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Block>
    </>
  );
}
