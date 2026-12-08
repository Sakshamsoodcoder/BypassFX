import { useLayoutEffect } from 'react';

/**
 * CE-2 loads a different stylesheet set per HTML page (auth pages use style.css,
 * the rest use home.css + page CSS) and those sheets conflict (:root tokens,
 * body, .btn-primary, .ticker). To keep the original CSS byte-for-byte, each
 * page injects its own sheets on mount and removes them on unmount.
 *
 * @param {string[]} sheets  CSS text imported with Vite's `?inline` suffix
 * @param {object}   opts    { bodyClass, title }
 */
export default function usePageStyles(sheets, { bodyClass = '', title } = {}) {
  useLayoutEffect(() => {
    const nodes = sheets.map((css) => {
      const el = document.createElement('style');
      el.setAttribute('data-page-style', '');
      el.textContent = css;
      document.head.appendChild(el);
      return el;
    });
    const classes = bodyClass.split(' ').filter(Boolean);
    classes.forEach((c) => document.body.classList.add(c));
    const prevTitle = document.title;
    if (title) document.title = title;

    return () => {
      nodes.forEach((el) => el.remove());
      classes.forEach((c) => document.body.classList.remove(c));
      document.title = prevTitle;
    };
    // sheets are static module imports, so this runs once per page mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
