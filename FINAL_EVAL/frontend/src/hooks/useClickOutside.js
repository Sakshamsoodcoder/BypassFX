import { useEffect } from 'react';

/** Calls `onOutside` on any document click outside `ref` while `active` is true. */
export default function useClickOutside(ref, active, onOutside) {
  useEffect(() => {
    if (!active) return undefined;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside();
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [ref, active, onOutside]);
}
