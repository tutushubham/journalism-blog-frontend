import { useEffect, useRef, useState } from 'react';

// Instagram's own embeds. A profile link shows the account's latest posts and keeps
// itself up to date; a post or reel link shows that one post.
const PROFILE = /^https:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:[?#].*)?$/;
const POST = /^https:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9._]+\/)?(p|reel)\/([\w-]{5,40})\/?/;
const RESERVED = new Set(['p', 'reel', 'reels', 'explore', 'accounts', 'stories', 'tv']);

export function instagramEmbed(link) {
  if (!link) return null;
  const post = link.match(POST);
  if (post) return { kind: 'post', src: `https://www.instagram.com/${post[1]}/${post[2]}/embed/` };
  const profile = link.match(PROFILE);
  if (profile && !RESERVED.has(profile[1].toLowerCase())) {
    return { kind: 'profile', handle: profile[1], src: `https://www.instagram.com/${profile[1]}/embed/` };
  }
  return null;
}

// The profile embed is a header, two rows of three square photos and a button,
// so its height follows its width.
function useProfileHeight() {
  const ref = useRef(null);
  const [h, setH] = useState(720);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setH(Math.round(entry.contentRect.width * (2 / 3) + 240)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, h];
}

export function InstaProfile({ handle, src, title }) {
  const [ref, h] = useProfileHeight();
  return (
    <figure className="relative">
      <span className="comic absolute -top-5 right-4 z-10 rotate-3 rounded-full border-2 border-fg bg-signal px-4 py-1 text-lg text-bg shadow-[3px_3px_0_var(--color-fg)]">
        Live from @{handle}
      </span>
      <div ref={ref} className="panel overflow-hidden rounded-3xl bg-white">
        <iframe src={src} title={title || `Latest posts from @${handle} on Instagram`} loading="lazy" scrolling="no" style={{ height: h }} className="block w-full" />
      </div>
    </figure>
  );
}

export function InstaPost({ src, title }) {
  return (
    <div className="panel overflow-hidden rounded-3xl bg-white">
      <iframe src={src} title={title || 'Instagram post'} loading="lazy" className="block h-[560px] w-full" />
    </div>
  );
}
