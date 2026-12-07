import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { resolveRouteMeta } from '../../config/routeMeta';

/**
 * Synchronizes browser tab title (`document.title`) and `<meta name="description">`
 * whenever the active route changes.
 */
export function useRouteMeta() {
  const { pathname } = useLocation();
  return resolveRouteMeta(pathname);
}

export default function RouteMetaSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveRouteMeta(pathname);
    if (meta?.browserTitle) {
      document.title = meta.browserTitle;
    }

    if (meta?.description) {
      let metaTag = document.querySelector('meta[name="description"]');
      if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.setAttribute('name', 'description');
        document.head.appendChild(metaTag);
      }
      metaTag.setAttribute('content', meta.description);
    }
  }, [pathname]);

  return null;
}
