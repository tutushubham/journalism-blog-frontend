import { lazy, Suspense, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Spinner from '../components/Spinner.jsx';
import { playApps } from '../config/site.js';
import '../play/play.css';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import NotFound from './NotFound.jsx';

// Each app downloads when someone opens it, and sits in a frame that suits what it was built with.
const apps = {
  calculator: { App: lazy(() => import('../play/calculator/Calculator.jsx')), frame: 'frame-phone' },
  'paddle-pals': { App: lazy(() => import('../play/paddle-pals/PaddlePals.jsx')), frame: 'frame-arcade' },
  'tic-tac-toe': { App: lazy(() => import('../play/tic-tac-toe/TicTacToe.jsx')), frame: 'frame-paper' },
};

function Room({ app }) {
  const { App, frame } = apps[app.slug];
  const navigate = useNavigate();
  useDocumentTitle(app.title);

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
      <div className="mt-4 grid items-center gap-x-14 gap-y-6 lg:grid-cols-[1fr_1.25fr]">
        <h1 className="brush ink-shadow text-[clamp(2.6rem,7vw,5rem)] leading-[1.02] lg:self-end">{app.title}</h1>
        <div className="flex justify-center pr-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className={`frame ${frame}`}>
            <Suspense fallback={<Spinner />}>
              <App />
            </Suspense>
          </div>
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
