import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { appUrl, playApps, site } from '../config/site.js';
import AppFrame from '../play/AppFrame.jsx';
import '../play/play.css';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import NotFound from './NotFound.jsx';

function Room({ app }) {
  const navigate = useNavigate();
  useDocumentTitle(app.title);
  // An app with two halves side by side gets the whole width, above its text.
  const wide = app.frame === 'desk';

  useEffect(() => {
    // Escape goes back to the shelf, unless the phone menu is open and will take it.
    const onKey = (e) => e.key === 'Escape' && !document.getElementById('mobile-nav') && navigate('/play');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  return (
    <div className="mx-auto max-w-6xl pt-8 pb-10">
      <Link to="/play" data-cursor="Back" className="inline-flex min-h-11 items-center font-display font-semibold">
        <span className="link-line">← Back to the shelf</span>
      </Link>
      <div className={`mt-4 grid items-center gap-x-14 gap-y-6 ${wide ? '' : 'lg:grid-cols-[1fr_1.25fr]'}`}>
        <h1 className="brush ink-shadow text-[clamp(2.6rem,7vw,5rem)] leading-[1.02] lg:self-end">{app.title}</h1>
        <div className={`flex justify-center pr-2 ${wide ? '' : 'lg:col-start-2 lg:row-span-2 lg:row-start-1'}`}>
          <AppFrame app={app} />
        </div>
        <div className="max-w-md lg:self-start">
          <p className="text-lg">{app.text}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {app.controls.map((c) => (
              <li key={c} className="rounded-lg border-2 border-fg px-3 py-1 text-sm">
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-5 font-mono text-xs leading-5 text-muted">{app.credit}</p>
          <p className="mt-2 flex gap-5 font-display font-semibold">
            <a href={`https://github.com/${site.github}/${app.repo}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">
              <span className="link-line">See the code</span>
            </a>
            <a href={appUrl(app)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">
              <span className="link-line">Open it full size</span>
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PlayApp() {
  const { slug } = useParams();
  const app = playApps.find((a) => a.slug === slug && !a.soon);
  return app ? <Room key={slug} app={app} /> : <NotFound />;
}
