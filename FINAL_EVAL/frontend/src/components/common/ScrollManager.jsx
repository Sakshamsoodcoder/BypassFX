import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Restores multi-page behaviour: a new page starts at the top, and a link like
 * "/#converterSection" scrolls to that section once it has rendered.
 */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useLayoutEffect(() => {
    if (!hash || hash === '#') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return undefined;
    }
    // Deferred: this layout effect runs before the new page's own layout
    // effects inject its stylesheet, so measuring now would hit unstyled layout.
    // 'instant' mirrors CE-2's native anchor jump on page load (html has smooth scrolling).
    let tries = 0;
    let timer;
    const tryScroll = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: 'instant' });
      else if (tries++ < 20) timer = setTimeout(tryScroll, 50);
    };
    timer = setTimeout(tryScroll, 0);
    return () => clearTimeout(timer);
  }, [pathname, hash, key]);

  return null;
}
