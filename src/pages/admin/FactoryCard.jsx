import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import Spinner from '../../components/Spinner.jsx';
import { api } from '../../lib/api.js';
import { renderMarkdown } from '../../lib/markdown.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import CardActions from './CardActions.jsx';

function Markdown({ source }) {
  return <div className="prose break-words !text-base !leading-7" dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }} />;
}

export default function FactoryCard() {
  const { owner, repo, number } = useParams();
  const path = `/admin/factory/cards/${owner}/${repo}/${number}`;
  const [state, setState] = useState({ status: 'loading' });
  useDocumentTitle(state.card?.title || 'Card');

  useEffect(() => {
    const ctrl = new AbortController();
    api(path, { auth: true, signal: ctrl.signal })
      .then(({ card }) => setState({ status: 'ready', card }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', message: err.message });
      });
    return () => ctrl.abort();
  }, [path]);

  const { status, card, message } = state;

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <Link to="/admin/factory" className="link-line mt-6 inline-block text-sm">
        ← Factory
      </Link>
      {status === 'loading' && <Spinner />}
      {status === 'error' && (
        <p role="alert" className="mt-6 text-red-600 dark:text-red-400">
          {message}
        </p>
      )}
      {status === 'ready' && (
        <article className="mt-4">
          <h1 className="font-display text-3xl font-bold break-words">{card.title}</h1>
          <p className="mt-2 font-mono text-xs text-muted">
            {[card.status, card.project, card.priority, card.risk && `${card.risk} risk`, card.approval === 'yes' && 'needs approval']
              .filter(Boolean)
              .join(' · ')}
          </p>
          <a href={card.url} target="_blank" rel="noopener noreferrer" className="link-line mt-2 inline-block text-sm">
            Open on GitHub ↗
          </a>
          <div className="mt-6">
            <Markdown source={card.body} />
          </div>
          <CardActions key={path} card={card} path={path} onChange={(next) => setState({ status: 'ready', card: next })} />
          <h2 className="label mt-10 mb-3">Comments ({card.comments.length})</h2>
          <ul className="space-y-3">
            {card.comments.map((c, i) => (
              <li key={i} className="rounded-2xl border border-line p-4">
                <p className="label mb-2">
                  {c.author} · {new Date(c.createdAt).toLocaleString()}
                </p>
                <Markdown source={c.body} />
              </li>
            ))}
          </ul>
        </article>
      )}
    </div>
  );
}
