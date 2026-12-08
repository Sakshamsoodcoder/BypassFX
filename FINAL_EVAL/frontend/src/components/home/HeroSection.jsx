import { Fragment, useState } from 'react';

// Sample corridors for the hero preview card (CE-2 home.js CORRIDOR_PREVIEWS)
const CORRIDOR_PREVIEWS = {
  'inr-eur': {
    fromFlag: '🇮🇳', fromCode: 'INR', fromAmount: '₹1,00,000', fromSub: 'Source',
    fee1: 'Wise 0.45%', hubFlag: '🇺🇸', hubCode: 'USD', hubAmount: '$1,146.22', hubSub: 'Relay Hub',
    fee2: 'Wise 0.45%', toFlag: '🇪🇺', toCode: 'EUR', toAmount: '€1,059.67', toSub: 'Target Yield',
    compare: 'Direct Bank Yield: €1,024.70', savings: '+€34.97 Added Value',
    status: 'ECB Mid-Market Baseline'
  },
  'usd-gbp': {
    fromFlag: '🇺🇸', fromCode: 'USD', fromAmount: '$10,000', fromSub: 'Source',
    fee1: 'Wise 0.45%', hubFlag: '🇪🇺', hubCode: 'EUR', hubAmount: '€9,203.40', hubSub: 'Relay Hub',
    fee2: 'Wise 0.45%', toFlag: '🇬🇧', toCode: 'GBP', toAmount: '£7,882.15', toSub: 'Target Yield',
    compare: 'Direct Bank Yield: £7,645.70', savings: '+£236.45 Added Value',
    status: 'ECB Mid-Market Baseline'
  },
  'eur-jpy': {
    fromFlag: '🇪🇺', fromCode: 'EUR', fromAmount: '€5,000', fromSub: 'Source',
    fee1: 'Wise 0.45%', hubFlag: '🇺🇸', hubCode: 'USD', hubAmount: '$5,385.50', hubSub: 'Relay Hub',
    fee2: 'Wise 0.45%', toFlag: '🇯🇵', toCode: 'JPY', toAmount: '¥822,140', toSub: 'Target Yield',
    compare: 'Direct Bank Yield: ¥794,200', savings: '+¥27,940 Added Value',
    status: 'ECB Mid-Market Baseline'
  }
};

const TABS = [
  { id: 'inr-eur', label: 'INR ➔ EUR' },
  { id: 'usd-gbp', label: 'USD ➔ GBP' },
  { id: 'eur-jpy', label: 'EUR ➔ JPY' }
];

export default function HeroSection() {
  const [corridor, setCorridor] = useState('inr-eur');
  const d = CORRIDOR_PREVIEWS[corridor];

  return (
    <>
        <section className="hero-section" id="heroSection">
          <div className="container hero-grid">
            {/* Left Hero Content */}
            <div className="hero-content">
              <div className="hero-badge">
                <span className="star-pill">★ 4.9</span>
                {' '}
                <span>Real-Time Arbitrage Engine • Mid-Market Rates</span>
              </div>
              <h1 className="hero-title">
                Find the Best Path for{' '}
                <em>Your Money.</em>
              </h1>
              <p className="hero-desc">
                Compare exchange rates, conversion fees, and multi-hop routes to discover the most efficient way to move your money.
              </p>
              <div className="hero-actions">
                <a href="#converterSection" className="btn-primary" id="heroBtnStart">
                  <span>Start Converting</span>
                  {' '}
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                    <path d="M4.167 10h11.666M10.833 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                {' '}
                <a href="#historySection" className="btn-secondary" id="heroBtnHistory">View History</a>
              </div>
              <div className="hero-stats">
                <div className="stat-item">
                  <span className="stat-value">0%</span>
                  {' '}
                  <span className="stat-label">Hidden Bank Spreads</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">30+</span>
                  {' '}
                  <span className="stat-label">Route Combinations</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">&lt; 150ms</span>
                  {' '}
                  <span className="stat-label">Graph Execution</span>
                </div>
              </div>
            </div>
            {/* Right Hero Visual Container: Interactive Currency Exchange Preview */}
            <div className="hero-image-wrapper has-native-ui" id="heroVisualContainer">
              <div className="hero-exchange-preview" id="heroExchangePreview" role="region" aria-label="Interactive Currency Exchange Preview">
                {/* Header bar with symmetrical two-row layout */}
                <div className="hep-header">
                  <div className="hep-header-top">
                    <div className="hep-badge-status">
                      <span className="hep-pulse-dot" aria-hidden="true" />
                      {' '}
                      <span>LIVE FX ROUTE ENGINE</span>
                    </div>
                    <div className="hep-status-pill">
                      <span>ECB BENCHMARK</span>
                    </div>
                  </div>
                  <div className="hep-tabs" role="tablist" aria-label="Sample Corridors">
                    {TABS.map((t, i) => (
                      <Fragment key={t.id}>
                        {i > 0 && ' '}
                        <button type="button" className={`hep-tab-btn${corridor === t.id ? ' active' : ''}`} data-corridor={t.id} role="tab" aria-selected={corridor === t.id ? 'true' : 'false'} onClick={() => setCorridor(t.id)}>{t.label}</button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {/* Route simulation card: Perfectly symmetrical 3-node grid with dedicated leg provider strip */}
                <div className="hep-route-card">
                  <div className="hep-card-title-row">
                    <span>OPTIMAL MULTI-HOP ROUTE</span>
                    {' '}
                    <span className="hep-cheapest-tag" id="hepRouteTag">CHEAPEST ROUTE FOUND ✓</span>
                  </div>
                  {/* Nodes flow row: 3 spacious nodes + sleek arrow connectors */}
                  <div className="hep-nodes-row" id="hepNodesRow">
                    {/* Node 1: Source */}
                    <div className="hep-node-box">
                      <div className="hep-node-top">
                        <span id="hepFromFlag">{d.fromFlag}</span>
                        {' '}
                        <span id="hepFromCode">{d.fromCode}</span>
                      </div>
                      <div className="hep-node-amount" id="hepFromAmount">{d.fromAmount}</div>
                      <div className="hep-node-sub" id="hepFromSub">{d.fromSub}</div>
                    </div>
                    {/* Arrow 1 */}
                    <div className="hep-arrow-step" aria-hidden="true">
                      <svg className="hep-arrow-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </div>
                    {/* Node 2: Intermediary Hub */}
                    <div className="hep-node-box">
                      <div className="hep-node-top">
                        <span id="hepHubFlag">{d.hubFlag}</span>
                        {' '}
                        <span id="hepHubCode">{d.hubCode}</span>
                      </div>
                      <div className="hep-node-amount" id="hepHubAmount">{d.hubAmount}</div>
                      <div className="hep-node-sub" id="hepHubSub">{d.hubSub}</div>
                    </div>
                    {/* Arrow 2 */}
                    <div className="hep-arrow-step" aria-hidden="true">
                      <svg className="hep-arrow-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </div>
                    {/* Node 3: Target */}
                    <div className="hep-node-box highlight">
                      <div className="hep-node-top">
                        <span id="hepToFlag">{d.toFlag}</span>
                        {' '}
                        <span id="hepToCode" style={{ color: 'var(--accent-electric)' }}>{d.toCode}</span>
                      </div>
                      <div className="hep-node-amount" id="hepToAmount">{d.toAmount}</div>
                      <div className="hep-node-sub" id="hepToSub">{d.toSub}</div>
                    </div>
                  </div>
                  {/* Dedicated Route Legs & Provider Fee Strip: Generous space, zero crowding */}
                  <div className="hep-legs-strip" aria-label="Route Hop Fees">
                    <div className="hep-leg-pill">
                      <span className="hep-leg-dot" aria-hidden="true" />
                      {' '}
                      <span className="hep-leg-num">Leg 1:</span>
                      {' '}
                      <span className="hep-step-fee" id="hepFee1">{d.fee1}</span>
                    </div>
                    <span className="hep-leg-arrow" aria-hidden="true">➔</span>
                    <div className="hep-leg-pill">
                      <span className="hep-leg-dot" aria-hidden="true" />
                      {' '}
                      <span className="hep-leg-num">Leg 2:</span>
                      {' '}
                      <span className="hep-step-fee" id="hepFee2">{d.fee2}</span>
                    </div>
                  </div>
                </div>
                {/* Savings banner: Balanced two-column grid */}
                <div className="hep-savings-strip">
                  <div className="hep-saving-label">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-electric)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                    <div className="hep-saving-info">
                      <span className="hep-saving-title" id="hepCompareText">{d.compare}</span>
                      {' '}
                      <span className="hep-saving-sub">Standard 3.3% SWIFT wire markup</span>
                    </div>
                  </div>
                  <div className="hep-saving-value-badge" id="hepSavingsText">{d.savings}</div>
                </div>
                {/* Footer status bar: Symmetrical left & right */}
                <div className="hep-footer-bar">
                  <span className="hep-indicator-live">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    {' '}
                    <span id="hepStatusRate">{d.status}</span>
                  </span>
                  {' '}
                  <span className="hep-footer-sub">Latency &lt; 45ms • Dijkstra v2.4</span>
                </div>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
