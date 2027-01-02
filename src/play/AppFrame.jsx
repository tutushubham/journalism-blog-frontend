import { useEffect, useState } from 'react';
import Spinner from '../components/Spinner.jsx';
import { appUrl } from '../config/site.js';

// Shows an app from its own web address. The app runs apart from this site: whatever goes wrong in it stays in
// its frame, and it can't open windows, leave the page, or read anything this site keeps in the browser.
export default function AppFrame({ app }) {
  const src = appUrl(app);
  const [loaded, setLoaded] = useState(false);
  const [missing, setMissing] = useState(false);

  // A frame can't tell when its page doesn't exist, so ask for the page as well. With no answer, the frame stays.
  useEffect(() => {
    const stop = new AbortController();
    fetch(src, { method: 'HEAD', signal: stop.signal })
      .then((res) => setMissing(!res.ok))
      .catch(() => {});
    return () => stop.abort();
  }, [src]);

  return (
    <div className={`frame frame-${app.frame}`}>
      <div className="relative">
        {missing ? (
          <p role="status" className="app-window flex items-center justify-center p-8 text-center text-lg">
            {app.title} is taking a nap. Please come back later.
          </p>
        ) : (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Spinner label={`Loading ${app.title}`} />
              </div>
            )}
            <iframe
              src={src}
              title={app.title}
              sandbox="allow-scripts allow-same-origin allow-forms"
              referrerPolicy="no-referrer"
              onLoad={() => setLoaded(true)}
              className={`app-window relative ${loaded ? '' : 'opacity-0'}`}
            />
          </>
        )}
      </div>
    </div>
  );
}
