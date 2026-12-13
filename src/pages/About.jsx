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
        <ol className="space-y-6">
          {about.work.map((job) => (
            <li key={job.place}>
              <p className="font-medium text-stone-900 dark:text-stone-100">
                {job.place} <span className="font-normal text-stone-500">· {job.years}</span>
              </p>
              <ul className="mt-1 space-y-0.5">
                {job.roles.map((r) => (
                  <li key={r.title} className="text-stone-600 dark:text-stone-400">
                    {r.title}
                    {r.years && <span className="text-stone-500"> · {r.years}</span>}
                  </li>
                ))}
              </ul>
              {job.highlights && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-stone-600 dark:text-stone-400">
                  {job.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Block>

      <Block title="Education">
        <ul className="space-y-3">
          {about.education.map((e) => (
            <li key={e.title}>
              <p className="font-medium text-stone-900 dark:text-stone-100">{e.title}</p>
              <p className="text-stone-600 dark:text-stone-400">
                {e.detail}
                {e.years && <span className="text-stone-500"> · {e.years}</span>}
              </p>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Community">
        <ul className="space-y-3">
          {about.community.map((c) => (
            <li key={`${c.title}-${c.place}`}>
              <p className="font-medium text-stone-900 dark:text-stone-100">{c.title}</p>
              <p className="text-stone-600 dark:text-stone-400">
                {c.place} <span className="text-stone-500">· {c.years}</span>
              </p>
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
