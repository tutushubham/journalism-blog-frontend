import PageHeader from '../components/PageHeader.jsx';
import CountUp from '../components/motion/CountUp.jsx';
import Marquee from '../components/motion/Marquee.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Timeline from '../components/ui/Timeline.jsx';
import { about, site } from '../config/site.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

function Block({ index, title, children }) {
  return (
    <section className="grid gap-6 border-t border-line py-12 md:grid-cols-12 md:py-16">
      <Reveal className="md:col-span-4">
        <p className="label">
          <span className="text-signal">({index})</span> {title}
        </p>
      </Reveal>
      <div className="md:col-span-8">{children}</div>
    </section>
  );
}

export default function About() {
  useDocumentTitle('About');
  return (
    <>
      <PageHeader eyebrow="About" index="01" title={`I'm ${site.nickname}.`}>
        {site.intro}
        <a
          href={site.resume}
          target="_blank"
          rel="noopener"
          data-cursor="Open"
          className="mt-8 flex w-fit items-center gap-2 rounded-full border-2 border-fg bg-signal px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[#0e0e0c] transition-transform hover:-translate-y-0.5"
        >
          Resume (PDF) <span aria-hidden="true">↗</span>
        </a>
      </PageHeader>

      <Reveal className="mb-20 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {[
          { to: new Date().getFullYear() - about.since, suffix: '+', text: 'years building Android apps, since 2018' },
          { to: 25, suffix: '+', text: 'shared Android libraries used by two apps' },
          { to: 10, suffix: ' min', text: 'builds, down from over an hour' },
          { to: 3, suffix: 'x', text: 'faster cold start, 4.5 s to 1.5 s' },
        ].map((s) => (
          <div key={s.text} className="border-t border-fg pt-4">
            <CountUp to={s.to} suffix={s.suffix} className="comic text-6xl sm:text-7xl" />
            <p className="mt-2 text-sm text-muted">{s.text}</p>
          </div>
        ))}
      </Reveal>

      <section aria-labelledby="work-title" className="border-t border-line pt-12 md:pt-16">
        <Reveal as="p" id="work-title" className="label mb-12">
          <span className="text-signal">(A)</span> Work
        </Reveal>
        <Timeline
          entries={about.work.map((job) => ({
            key: job.place,
            marker: job.years.match(/\d{4}/)?.[0] ?? '',
            sub: job.years,
            content: (
              <>
                <h2 className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-none font-bold tracking-[-0.03em]">{job.place}</h2>
                <ul className="mt-3 space-y-6">
                  {job.roles.map((r) => (
                    <li key={r.title}>
                      <p className="font-serif text-xl italic text-muted">
                        {r.title}
                        {r.years && <span className="font-mono text-xs not-italic"> · {r.years}</span>}
                      </p>
                      {r.highlights && (
                        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                          {r.highlights.map((h) => (
                            <li key={h} className="panel rounded-2xl bg-card p-4 text-sm">
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            ),
          }))}
        />
      </section>

      <Block index="B" title="Education">
        <ul className="space-y-6">
          {about.education.map((e) => (
            <Reveal as="li" key={e.title}>
              <p className="font-display text-2xl font-bold tracking-tight">{e.title}</p>
              <p className="mt-1 text-muted">
                {e.detail} <span className="label">· {e.years}</span>
              </p>
            </Reveal>
          ))}
        </ul>
      </Block>

      <Block index="C" title="Community">
        <ul className="space-y-6">
          {about.community.map((c) => (
            <Reveal as="li" key={`${c.title}-${c.place}`}>
              <p className="font-display text-2xl font-bold tracking-tight">{c.title}</p>
              <p className="mt-1 text-muted">
                {c.place} <span className="label">· {c.years}</span>
              </p>
            </Reveal>
          ))}
        </ul>
      </Block>

      <section aria-label="Skills" className="-mx-5 border-y border-line py-6 sm:-mx-8">
        <Marquee speed={2} className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
          {about.skills.map((s) => (
            <span key={s} className="flex items-center">
              <span className="px-6">{s}</span>
              <span aria-hidden="true" className="text-signal">✺</span>
            </span>
          ))}
        </Marquee>
        <ul className="sr-only">
          {about.skills.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
