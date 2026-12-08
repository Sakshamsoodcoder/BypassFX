import { Fragment, useEffect, useRef, useState } from 'react';
import { CURRENCIES, getCurrencyMeta } from '../../data/currencies';
import Flag from '../common/Flag';
import useClickOutside from '../../hooks/useClickOutside';

/**
 * Searchable currency dropdown with quick hub pills
 * (CE-2 home.js CustomCurrencyDropdown). `prefix` is "from" / "to" and keeps
 * CE-2's element ids. The rates page passes `hiddenId` / `flagHeight` (22x16 flags).
 */
export default function CurrencyDropdown({ prefix, value, onChange, hubs, searchLabel, isOpen, setOpen, hiddenId, flagHeight }) {
  const containerRef = useRef(null);
  const searchRef = useRef(null);
  const [term, setTerm] = useState('');
  const meta = getCurrencyMeta(value);

  useClickOutside(containerRef, isOpen, () => setOpen(false));

  // Reset the search and focus it each time the menu opens
  useEffect(() => {
    if (!isOpen) return undefined;
    setTerm('');
    const t = setTimeout(() => searchRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [isOpen]);

  const choose = (code) => {
    onChange(getCurrencyMeta(code).code);
    setOpen(false);
  };

  const q = term.toLowerCase().trim();
  const filtered = CURRENCIES.filter((c) => !q ||
    c.code.toLowerCase().includes(q) ||
    c.name.toLowerCase().includes(q) ||
    (c.country && c.country.toLowerCase().includes(q)));

  return (
    <div className={`custom-currency-dropdown${isOpen ? ' active' : ''}`} id={`${prefix}DropdownContainer`} ref={containerRef}>
      <button
        type="button"
        className="currency-dropdown-trigger"
        id={`${prefix}CurrencyTrigger`}
        aria-haspopup="listbox"
        aria-expanded={isOpen ? 'true' : 'false'}
        onClick={(e) => { e.stopPropagation(); setOpen(!isOpen); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); }
        }}
      >
        <div className="trigger-left">
          <span className="trigger-flag" id={`${prefix}Flag`}><Flag meta={meta} height={flagHeight} /></span>{' '}
          <span className="trigger-code" id={`${prefix}Code`}>{meta.code}</span>{' '}
          <span className="trigger-name" id={`${prefix}Name`}>— {meta.name}</span>
        </div>
        <svg className="trigger-arrow" width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>{' '}
      <input type="hidden" id={hiddenId || `${prefix}Currency`} name={hiddenId || `${prefix}Currency`} value={meta.code} readOnly />
      {/* Floating Dropdown Popover */}
      <div className="currency-dropdown-menu" id={`${prefix}DropdownMenu`} role="listbox">
        <div className="dropdown-search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>{' '}
          <input
            type="text"
            className="dropdown-search-input"
            id={`${prefix}SearchInput`}
            placeholder="Search currency or country..."
            aria-label={searchLabel}
            ref={searchRef}
            value={term}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
        <div className="dropdown-quick-hubs">
          <span className="hubs-label">Popular:</span>
          {hubs.map((code) => (
            <Fragment key={code}>
              {' '}
              <button
                type="button"
                className={`hub-pill${code === meta.code ? ' active' : ''}`}
                data-target={prefix}
                data-code={code}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); choose(code); }}
              >
                {code}
              </button>
            </Fragment>
          ))}
        </div>
        <div className="dropdown-currency-list" id={`${prefix}CurrencyList`}>
          {isOpen && (filtered.length === 0 ? (
            <div className="dropdown-no-results"><span>No matching currency found</span></div>
          ) : filtered.map((c) => {
            const selected = c.code === meta.code;
            return (
              <div
                key={c.code}
                className={`dropdown-currency-item${selected ? ' selected' : ''}`}
                data-code={c.code}
                role="option"
                aria-selected={selected ? 'true' : 'false'}
                onClick={(e) => { e.stopPropagation(); choose(c.code); }}
              >
                <div className="item-left">
                  <span className="item-flag"><Flag meta={c} height={flagHeight} /></span>
                  <div className="item-text-wrap">
                    <span className="item-code">{c.code}</span>
                    <span className="item-name"> — {c.name}</span>
                  </div>
                </div>
                <div className="item-right">
                  <span className="item-symbol">{c.symbol}</span>
                  <span className="item-check">✓</span>
                </div>
              </div>
            );
          }))}
        </div>
      </div>
    </div>
  );
}
