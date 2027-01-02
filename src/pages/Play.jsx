import { Link } from 'react-router';
import PageHeader from '../components/PageHeader.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { playApps } from '../config/site.js';
import { BoxPal, pals } from '../play/Pals.jsx';
import '../play/play.css';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

// One character on its piece of shelf. An app that isn't ready yet is only a picture.
function Spot({ app }) {
  const Pal = pals[app.slug] ?? BoxPal;
  const inside = (
    <>
      <Pal />
      <span className="plank block" />
      <span className="block px-1 pt-4 text-center">
        <span className="comic block text-2xl leading-tight transition-colors group-hover:text-signal group-focus-visible:text-signal sm:text-4xl">
          {app.title}
        </span>
        <span className="mt-1 block font-mono text-xs text-muted">{app.soon ?? app.stack}</span>
      </span>
    </>
  );
  if (app.soon) return <div>{inside}</div>;
  return (
    <Link to={`/play/${app.slug}`} data-cursor="Play" className="group block rounded-2xl">
      {inside}
    </Link>
  );
}

export default function Play() {
  useDocumentTitle('Play');
  return (
    <div className="mx-auto max-w-6xl pb-10">
      <PageHeader eyebrow="Try something" index="03" title="Play">
        Small things I made while learning, tidied up so you can try them right here. Pick someone off the shelf.
      </PageHeader>
      <Reveal as="ul" className="shelf sm:-mt-10">
        {playApps.map((app) => (
          <li key={app.slug}>
            <Spot app={app} />
          </li>
        ))}
      </Reveal>
    </div>
  );
}
