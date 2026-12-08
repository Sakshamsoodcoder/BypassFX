import { Fragment, useState } from 'react';
import CurrencyDropdown from './CurrencyDropdown';
import HopsDropdown from './HopsDropdown';
import ConversionResult from './ConversionResult';

const QUICK_AMOUNTS = [
  { value: '1000', label: '1,000' },
  { value: '10000', label: '10,000' },
  { value: '50000', label: '50,000' },
  { value: '100000', label: '1,00,000' }
];

const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
    <path d="M4.167 10h11.666M10.833 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Main converter (CE-2 index.html section 6). All state lives in useConverter. */
export default function ConverterSection({ conv }) {
  const [openMenu, setOpenMenu] = useState(null); // 'from' | 'to' | 'hops' | null
  const [swapSpin, setSwapSpin] = useState(false);
  const menuSetter = (name) => (open) => setOpenMenu(open ? name : (cur) => (cur === name ? null : cur));

  const handleSwap = () => {
    conv.swap();
    setSwapSpin(true);
    setTimeout(() => setSwapSpin(false), 300);
  };

  return (
      <section className="converter-section" id="converterSection">
        <div className="container">
          {/* Outer Banner Card (Wise 100% Transparent Inspiration) */}
          <div className="converter-container-card">
            <div className="converter-inner-grid">
              {/* Left Info Panel */}
              <div className="converter-hero-text">
                <span className="section-tag dark">Smart FX Calculator</span>
                <h2>
                  100% Transparent.
                  <br />
                  <em>Find the Best Route.</em>
                </h2>
                <p>
                  Use our graph engine to see how much more you'd receive by routing through optimal liquidity paths vs standard bank rates.
                </p>
                <ul className="converter-highlights">
                  <li>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {' '}
                    <span>Dijkstra-optimized multi-hop pathfinding</span>
                  </li>
                  <li>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {' '}
                    <span>Fixed & percentage fee deduction modeled per leg</span>
                  </li>
                  <li>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {' '}
                    <span>Saved locally to your personal conversion log</span>
                  </li>
                </ul>
              </div>
              {/* Right Interactive Form Card */}
              <div className="converter-card" id="mainConverterCard">
                <div className="converter-card-header">
                  <h3>Currency Converter</h3>
                  <p>Find the most efficient route for your conversion.</p>
                </div>
                <form id="converterFormMain" noValidate onSubmit={(e) => { e.preventDefault(); conv.submit(); }}>
                  {/* Amount Input */}
                  <div className="input-row">
                    <label htmlFor="convertAmount">Amount</label>
                    <div className="input-box">
                      <input type="number" id="convertAmount" name="amount" min="1" step="any" placeholder="10,000" required
                        value={conv.amount} onChange={(e) => conv.setAmount(e.target.value)} />
                    </div>
                    {/* Quick Amount Chips */}
                    <div className="quick-chips">
                      {QUICK_AMOUNTS.map((q, i) => (
                        <Fragment key={q.value}>
                          {i > 0 && ' '}
                          <button type="button" className="chip-btn" data-value={q.value} onClick={() => conv.setAmount(q.value)}>{q.label}</button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  {/* From Currency Custom Dropdown */}
                  <div className="input-row">
                    <label htmlFor="fromCurrencyTrigger">From</label>
                    <CurrencyDropdown prefix="from" value={conv.fromCur} onChange={conv.setFromCur}
                      hubs={['INR', 'USD', 'EUR', 'GBP', 'AED']} searchLabel="Search source currency"
                      isOpen={openMenu === 'from'} setOpen={menuSetter('from')} />
                  </div>
                  {/* Swap Button */}
                  <div className="swap-row">
                    <button type="button" className="btn-swap" id="btnSwapCurrencies" aria-label="Swap Currencies" title="Swap currencies"
                      style={swapSpin ? { transform: 'rotate(180deg) scale(1.1)' } : undefined} onClick={handleSwap}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                      </svg>
                    </button>
                  </div>
                  {/* To Currency Custom Dropdown */}
                  <div className="input-row">
                    <label htmlFor="toCurrencyTrigger">To</label>
                    <CurrencyDropdown prefix="to" value={conv.toCur} onChange={conv.setToCur}
                      hubs={['EUR', 'USD', 'GBP', 'INR', 'JPY']} searchLabel="Search target currency"
                      isOpen={openMenu === 'to'} setOpen={menuSetter('to')} />
                  </div>
                  {/* Converter Options (Hops) */}
                  <div className="converter-options">
                    <div className="hops-label-group">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hops-icon">
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                      </svg>{' '}
                      <label htmlFor="maxHopsTrigger">Path Depth (Max Hops)</label>
                    </div>
                    {/* Custom Styled Hops Dropdown */}
                    <HopsDropdown value={conv.maxHops} onChange={conv.setMaxHops}
                      isOpen={openMenu === 'hops'} setOpen={menuSetter('hops')} />
                  </div>
                  {/* Primary CTA Button */}
                  <button type="submit" className="btn-primary btn-find-route" id="btnSubmitConvert" disabled={conv.busy}>
                    {conv.busy ? (
                      <>
                        <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid #FFFFFF', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin-loader 0.8s linear infinite' }} />
                        <span>Finding Best Path…</span>
                      </>
                    ) : (
                      <>
                        <span>Find Best Route</span>{' '}
                        <ArrowIcon />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
            {/* Result Section (Reveals Dynamically When Authenticated) */}
            <ConversionResult view={conv.view} isStale={conv.isStale} onClear={conv.clearResult} />
          </div>
        </div>
      </section>
  );
}
