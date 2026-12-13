import { useState } from 'react';
import { ogImage, prettyName } from '../../lib/github.js';
import Spotlight from '../ui/Spotlight.jsx';

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });

// A repo as a comic cover: GitHub's own preview picture on top, the details below.
// Featured repos get a bigger cover with a badge.
export default function RepoCover({ repo, featured, i }) {
  const [imgOk, setImgOk] = useState(true);
  const live = repo.homepage && /^https?:\/\//.test(repo.homepage);
  return (
    <Spotlight as="article" className={`panel flex h-full flex-col overflow-hidden rounded-3xl bg-card ${featured ? 'md:w-[26rem]' : 'md:w-[20rem]'}`}>
      <div className="relative aspect-[2/1] overflow-hidden border-b-2 border-fg bg-bg">
        {imgOk ? (
          <img
            src={ogImage(repo.name)}
            alt=""
            loading="lazy"
            decoding="async"
            width="1200"
            height="600"
            onError={() => setImgOk(false)}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
          />
        ) : (
          <div className="halftone flex h-full items-end p-4">
            <span className="comic text-4xl">{repo.language || 'Code'}</span>
          </div>
        )}
        <span className="absolute bottom-3 left-3 rounded-full border-2 border-fg bg-bg px-2 py-0.5 font-mono text-[0.65rem]">
          #{String(i + 1).padStart(2, '0')}
        </span>
        {featured && (
          <span className="comic absolute top-3 right-3 -rotate-3 rounded-md border-2 border-fg bg-signal px-2 py-0.5 text-lg text-[#0e0e0c]">
            Featured
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className={`font-display leading-[0.95] font-bold tracking-[-0.03em] capitalize ${featured ? 'text-3xl' : 'text-2xl'}`}>
          {prettyName(repo.name)}
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted">{repo.description || 'No description yet.'}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3 text-sm">
          {repo.language && <span className="label !text-fg">{repo.language}</span>}
          {repo.stargazers_count > 0 && <span className="label">★ {repo.stargazers_count}</span>}
          <span className="label">{monthYear.format(new Date(repo.created_at))}</span>
          <span className="ml-auto flex gap-3">
            <a href={repo.html_url} target="_blank" rel="noopener noreferrer" data-cursor="Code" className="link-line font-medium">
              Code ↗
            </a>
            {live && (
              <a href={repo.homepage} target="_blank" rel="noopener noreferrer" data-cursor="Live" className="link-line font-medium text-signal">
                Live ↗
              </a>
            )}
          </span>
        </div>
      </div>
    </Spotlight>
  );
}
