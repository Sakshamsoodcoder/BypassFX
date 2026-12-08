import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function SmartShowcase() {
  // Interactive 3D card: click / Enter / Space flips it
  const [flipped, setFlipped] = useState(false);

  return (
    <>
        <section className="smart-showcase-section" id="smartRoutingShowcase">
          <div className="container">
            <div className="smart-showcase-grid">
              {/* Left Column: Marketing Content & Value Proposition */}
              <div className="smart-showcase-content">
                <div className="smart-badge-wrap">
                  <span className="section-tag-pill">
                    <span className="tag-pulse-dot" />
                    {' '}SMART GLOBAL TRANSFERS
                  </span>
                </div>
                <h2 className="smart-showcase-heading">Find the Smarter Route for Your Money.</h2>
                <p className="smart-showcase-desc">
                  BypassFX helps users navigate global currency transfers with greater transparency. Compare exchange rates, analyze provider spreads, and discover smarter conversion routes before making a transfer.
                </p>
                <ul className="smart-feature-checklist">
                  <li className="smart-feature-item">
                    <div className="check-icon-box">
                      <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span>Compare exchange rates across routes</span>
                  </li>
                  <li className="smart-feature-item">
                    <div className="check-icon-box">
                      <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span>Identify hidden spreads and transfer costs</span>
                  </li>
                  <li className="smart-feature-item">
                    <div className="check-icon-box">
                      <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span>Discover smarter multi-currency paths</span>
                  </li>
                </ul>
                <div className="smart-showcase-actions">
                  <Link to="/rates" className="btn-primary smart-cta-btn">
                    <span>Explore Exchange Rates</span>
                    {' '}
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                      <path d="M4.167 10h11.666M10.833 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                  {' '}
                  <a href="#howItWorksSection" className="btn-secondary smart-secondary-btn">
                    <span>How BypassFX Works →</span>
                  </a>
                </div>
              </div>
              {/* Right Column: Interactive 3D BypassFX Smart Currency Card */}
              <div className="smart-showcase-visual">
                <div className="card-visual-wrapper">
                  <div className="card-ambient-glow" />
                  <div
                    className={`flip-card${flipped ? ' flipped' : ''}`}
                    id="bypassfxFlipCard"
                    tabIndex="0"
                    role="region"
                    aria-label="Interactive 3D BypassFX Smart Currency Card"
                    onClick={() => setFlipped((f) => !f)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped((f) => !f); }
                    }}
                  >
                    <div className="flip-card-inner">
                      {/* FRONT OF CARD */}
                      <div className="flip-card-front">
                        {/* Subtle Background Vector / Circuit Overlay */}
                        <div className="card-circuit-bg" />
                        <div className="card-shimmer-highlight" />
                        {/* Top Header: Logo + Subtitle + Contactless Wave */}
                        <div className="card-header-row">
                          <div className="card-brand-group">
                            <div className="card-logo-symbol">
                              <img src="/assets/logo.svg" alt="BypassFX" width="28" height="28" />
                            </div>
                            <div className="card-brand-texts">
                              <span className="card-brand-title">BYPASSFX</span>
                              {' '}
                              <span className="card-brand-sub">SMART ROUTING</span>
                            </div>
                          </div>
                          {/* Contactless & Status */}
                          <div className="card-contactless-wrap" title="Contactless Smart Arbitrage">
                            <svg className="contactless-wave-svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                              <path d="M8.5 16.5a5 5 0 0 1 0-9" />
                              <path d="M12 19a8.5 8.5 0 0 1 0-14" />
                              <path d="M15.5 21.5a12 12 0 0 1 0-19" />
                            </svg>
                          </div>
                        </div>
                        {/* Chip & Active Route Indicator Row */}
                        <div className="card-chip-route-row">
                          {/* Metallic EMV Chip */}
                          <div className="emv-chip" title="EMV Smart Crypto Engine">
                            <div className="chip-line horizontal" />
                            <div className="chip-line vertical" />
                            <div className="chip-inner-core" />
                          </div>
                          {/* Route Badge */}
                          <div className="card-route-pill">
                            <span className="route-corridor">USD ➔ EUR ➔ INR</span>
                            {' '}
                            <span className="route-status-tag">BEST ROUTE FOUND ✓</span>
                          </div>
                        </div>
                        {/* Card Number (Arbitrage Security Protocol Code) */}
                        <div className="card-number-display">
                          <span>9759</span>
                          {' '}
                          <span>2484</span>
                          {' '}
                          <span>5269</span>
                          {' '}
                          <span>6576</span>
                        </div>
                        {/* Footer: Cardholder & Expiry */}
                        <div className="card-footer-row">
                          <div className="card-holder-block">
                            <span className="card-mini-label">NETWORK PROTOCOL</span>
                            {' '}
                            <span className="card-holder-name">GLOBAL CURRENCY</span>
                          </div>
                          <div className="card-expiry-block">
                            <span className="card-mini-label">EXP / STATUS</span>
                            {' '}
                            <span className="card-expiry-val">LIVE / 24</span>
                          </div>
                          {/* Hologram Security Seal */}
                          <div className="card-hologram-seal" title="256-Bit Encrypted Routing">
                            <div className="hologram-inner" />
                          </div>
                        </div>
                      </div>
                      {/* BACK OF CARD */}
                      <div className="flip-card-back">
                        <div className="card-circuit-bg back" />
                        {/* Magnetic Strip */}
                        <div className="card-magnetic-strip" />
                        {/* Signature & CVV Area */}
                        <div className="card-back-body">
                          <div className="signature-cvv-row">
                            <div className="signature-panel">
                              <span className="sig-pattern">DIJKSTRA PATHFINDING PROTOCOL // ENCRYPTED ARBITRAGE</span>
                            </div>
                            <div className="cvv-panel">
                              <span className="cvv-label">CVV</span>
                              {' '}
                              <span className="cvv-number">849</span>
                            </div>
                          </div>
                          {/* Tagline & Route Security Summary */}
                          <div className="card-back-info">
                            <p className="card-back-tagline">"Navigate Money Smarter"</p>
                            <p className="card-back-details">Zero hidden bank spreads • Optimal liquidity hops • Real-time mid-market intelligence</p>
                          </div>
                          {/* Back Footer */}
                          <div className="card-back-footer">
                            <div className="card-back-brand">
                              <img src="/assets/logo.svg" alt="BypassFX" width="18" height="18" />
                              {' '}
                              <span>BypassFX Global FX Protocol</span>
                            </div>
                            <span className="card-back-cert">256-BIT ENCRYPTION</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
