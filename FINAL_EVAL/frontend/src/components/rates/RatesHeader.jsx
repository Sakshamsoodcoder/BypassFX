import { Fragment, useState } from 'react';
import CurrencyDropdown from '../home/CurrencyDropdown';

const QUICK_PAIRS = [
  ['USD', 'INR'], ['EUR', 'USD'], ['GBP', 'INR'], ['USD', 'JPY'],
  ['EUR', 'GBP'], ['AUD', 'USD'], ['USD', 'AED']
];

/** Page title block plus base/target selectors, swap button and quick pair chips. */
export default function RatesHeader({ engine }) {
  const { state: s, applyPairAndTimeframe } = engine;
  const [openMenu, setOpenMenu] = useState(null);

  return (
    <section className="rates-hero-header">
      <div className="rates-header-titles">
        <div className="rates-badge-pill">
          <span className="pulse-dot-green" />{' '}
          <span>Real-Time Market Stream</span>
        </div>
        <h1>Live Market Intelligence</h1>
        <p>
          Real-time exchange rate analytics, simulated live tick streams, and multi-hop corridor benchmarking.
        </p>
      </div>
      {/* Quick Pair Selector Controls */}
      <div className="rates-control-panel">
        <div className="currency-selectors-wrap">
          {/* Base Currency Custom Dropdown */}
          <div className="select-group">
            <label htmlFor="baseCurrencyTrigger">Base Currency</label>
            <CurrencyDropdown
              prefix="base"
              hiddenId="baseCurrencySelect"
              flagHeight={16}
              value={s.base}
              onChange={(code) => applyPairAndTimeframe(code, s.target)}
              hubs={['USD', 'EUR', 'GBP', 'INR', 'JPY']}
              searchLabel="Search base currency"
              isOpen={openMenu === 'base'}
              setOpen={(o) => setOpenMenu(o ? 'base' : null)}
            />
          </div>
          {/* Swap Button */}
          <button
            type="button"
            className="btn-swap-pairs"
            id="btnSwapPairs"
            title="Swap Currencies"
            aria-label="Swap Currencies"
            onClick={() => applyPairAndTimeframe(s.target, s.base)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </button>
          {/* Target Currency Custom Dropdown */}
          <div className="select-group">
            <label htmlFor="targetCurrencyTrigger">Target Currency</label>
            <CurrencyDropdown
              prefix="target"
              hiddenId="targetCurrencySelect"
              flagHeight={16}
              value={s.target}
              onChange={(code) => applyPairAndTimeframe(s.base, code)}
              hubs={['INR', 'USD', 'EUR', 'GBP', 'JPY']}
              searchLabel="Search target currency"
              isOpen={openMenu === 'target'}
              setOpen={(o) => setOpenMenu(o ? 'target' : null)}
            />
          </div>
        </div>
        {/* Quick Hub Chips */}
        <div className="quick-pairs-strip">
          <span className="strip-label">Popular:</span>
          {QUICK_PAIRS.map(([b, t]) => (
            <Fragment key={b + t}>
              {' '}
              <button
                type="button"
                className={`quick-pair-chip${s.activeChip.base === b && s.activeChip.target === t ? ' active' : ''}`}
                data-base={b}
                data-target={t}
                onClick={() => applyPairAndTimeframe(b, t)}
              >
                {b}/{t}
              </button>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
