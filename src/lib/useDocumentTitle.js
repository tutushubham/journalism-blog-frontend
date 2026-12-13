import { useEffect } from 'react';
import { site } from '../config/site.js';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} · ${site.tagline}`;
  }, [title]);
}
