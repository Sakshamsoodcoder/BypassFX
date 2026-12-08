import { useState } from 'react';

/**
 * Flag image from flagcdn with emoji fallback (CE-2 getFlagHtml).
 * `meta` needs { iso, code, flag }. Sizes default to CE-2 home.js (22x15 / large 26x18).
 */
export default function Flag({ meta, size = 'normal', width, height, style, className = 'currency-flag-img' }) {
  const [failed, setFailed] = useState(false);
  if (!meta) return null;
  const iso = (meta.iso || 'un').toLowerCase();
  const w = width || (size === 'large' ? 26 : 22);
  const h = height || (size === 'large' ? 18 : 15);
  const code = meta.code || 'Currency';
  return (
    <>
      {!failed && (
        <img
          src={`https://flagcdn.com/w40/${iso}.png`}
          srcSet={`https://flagcdn.com/w80/${iso}.png 2x`}
          width={w}
          height={h}
          alt={`${code} flag`}
          className={className}
          loading="lazy"
          style={style}
          onError={() => setFailed(true)}
        />
      )}
      <span className="flag-fallback" style={{ display: failed ? 'inline' : 'none' }}>{meta.flag || '🌐'}</span>
    </>
  );
}
