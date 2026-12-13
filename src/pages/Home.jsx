import { Link } from 'react-router';
import { sections, site } from '../config/site.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function Home() {
  useDocumentTitle();
  return (
    <div className="space-y-20">
      <section className="pt-6 sm:pt-12">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent-600 dark:text-accent-400">
          Hi, I&apos;m {site.nickname}
        </p>
        <h1 className="font-display max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight text-stone-900 sm:text-6xl dark:text-stone-50">
          {site.name}
        </h1>
        <p className="mt-5 text-xl font-medium text-stone-700 dark:text-stone-300">
          {site.role}. {site.tagline}
        </p>
        <p className="mt-4 max-w-2xl text-lg text-stone-600 dark:text-stone-400">{site.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/projects"
            className="rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-accent-400"
          >
            See my projects
          </Link>
          <Link
            to="/blog"
            className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-800 transition hover:border-accent-500 dark:border-stone-700 dark:text-stone-200"
          >
            Read the blog
          </Link>
        </div>
      </section>

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="sr-only">
          Sections
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {sections.map((s) => (
            <li key={s.to}>
              <Link
                to={s.to}
                className="group block h-full rounded-2xl border border-stone-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-accent-400 hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
              >
                <h3 className="font-display flex items-center justify-between text-xl font-semibold text-stone-900 dark:text-stone-50">
                  {s.label}
                  <span aria-hidden="true" className="text-accent-500 transition group-hover:translate-x-1">
                    →
                  </span>
                </h3>
                <p className="mt-2 text-stone-600 dark:text-stone-400">{s.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="elsewhere-heading" className="rounded-2xl bg-stone-100 p-6 sm:p-8 dark:bg-stone-900/60">
        <h2 id="elsewhere-heading" className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50">
          Find me elsewhere
        </h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-accent-500 hover:text-accent-600 dark:border-stone-700 dark:text-stone-300 dark:hover:text-accent-400"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
