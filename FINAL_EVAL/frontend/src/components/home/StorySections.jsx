import { useState } from 'react';
import { Link } from 'react-router-dom';

// Hover tips for the route topology graph nodes (CE-2 home.js NODE_TIPS)
const NODE_TIPS = {
  INR: 'Source Currency: ₹1,00,000 sent via Wise Liquidity Gateway',
  USD: 'Alternative Hub: Bypassed due to 2.5% wire spread markup',
  GBP: 'Optimal Intermediary Hub: 0.40% low-spread corridor selected',
  EUR: 'Target Destination: Highest net payout delivered (0.75% total fee)'
};

export default function StorySections() {
  const [hoverNode, setHoverNode] = useState(null);

  return (
    <>
        {/* Story 1: Save on Travels */}
        <section className="story-section alt-bg">
          <div className="container">
            <div className="story-grid">
              <div className="story-content">
                <span className="section-tag">Cross-Border Arbitrage</span>
                <h2>Save on Your Transfers & Travels Abroad</h2>
                <p className="story-lead">
                  Moving money between foreign currencies shouldn't cost you an arm and a leg in hidden spreads.
                </p>
                <ul className="story-feature-list">
                  <li className="story-feature-item">
                    <div className="story-feature-icon">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="story-feature-text">
                      <h4>Get the real mid-market exchange rate</h4>
                      <p>Pay at the rate you usually check on Google, with zero hidden markup.</p>
                    </div>
                  </li>
                  <li className="story-feature-item">
                    <div className="story-feature-icon">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="story-feature-text">
                      <h4>40+ currencies across 180+ countries</h4>
                      <p>Our smart multi-hop graph conversions operate globally across all major trade hubs.</p>
                    </div>
                  </li>
                </ul>
              </div>
              {/* Visual Container: Native Responsive Currency Route Graph */}
              <div className="story-visual-container has-native-ui" id="routeGraphVisualContainer">
                <div className="native-route-graph-card" role="region" aria-label="Currency Route Topology Graph">
                  {/* Top Header */}
                  <div className="nrg-header-wrap">
                    <div className="fallback-badge-row">
                      <span className="fallback-pill">TOPOLOGY DISCOVERY</span>
                      {' '}
                      <span className="fallback-live-indicator">
                        <span className="pulse-dot" />
                        {' '}LIVE SCAN
                      </span>
                    </div>
                    <div className="fallback-route-code">INR ➔ GBP ➔ EUR</div>
                  </div>
                  {/* Main SVG Graph Viewport */}
                  <div className="nrg-svg-container">
                    <svg viewBox="0 0 640 340" className="nrg-svg" role="img" aria-label="BypassFX Currency Route Graph">
                      <defs>
                        {/* Marker for Optimal Route (Emerald) */}
                        <marker id="arrow-opt" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 9 5 L 0 9 z" fill="#22C55E" />
                        </marker>
                        {/* Marker for Muted Alternatives */}
                        <marker id="arrow-mut" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                          <path d="M 0 1 L 9 5 L 0 9 z" fill="#79A891" />
                        </marker>
                        {/* Glow Filter for Optimal Path */}
                        <filter id="opt-glow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#22C55E" floodOpacity="0.6" />
                        </filter>
                      </defs>
                      {/* ── Muted Alternative Paths (Bank Wire, PayPal) ── */}
                      {/* INR -> USD (Bank Wire 2.5%) */}
                      <path d="M 95 204 C 110 135, 145 88, 198 82" stroke="rgba(121, 168, 145, 0.45)" strokeWidth="1.8" strokeDasharray="4,4" fill="none" markerEnd="url(#arrow-mut)" />
                      <rect x="100" y="128" width="80" height="20" rx="10" fill="#072218" stroke="rgba(121, 168, 145, 0.4)" strokeWidth="1" />
                      <text x="140" y="142" fill="#A9D6BF" fontSize="9" textAnchor="middle" fontFamily="monospace">Bank (2.5%)</text>
                      {/* USD -> EUR (PayPal 3.0%) */}
                      <path d="M 262 76 C 340 32, 450 42, 526 88" stroke="rgba(121, 168, 145, 0.45)" strokeWidth="1.8" strokeDasharray="4,4" fill="none" markerEnd="url(#arrow-mut)" />
                      <rect x="354" y="38" width="84" height="20" rx="10" fill="#072218" stroke="rgba(121, 168, 145, 0.4)" strokeWidth="1" />
                      <text x="396" y="52" fill="#A9D6BF" fontSize="9" textAnchor="middle" fontFamily="monospace">PayPal (3.0%)</text>
                      {/* USD -> GBP (Bank Wire 2.0%) */}
                      <path d="M 246 110 L 382 195" stroke="rgba(121, 168, 145, 0.45)" strokeWidth="1.8" strokeDasharray="4,4" fill="none" markerEnd="url(#arrow-mut)" />
                      <rect x="274" y="138" width="80" height="20" rx="10" fill="#072218" stroke="rgba(121, 168, 145, 0.4)" strokeWidth="1" />
                      <text x="314" y="152" fill="#A9D6BF" fontSize="9" textAnchor="middle" fontFamily="monospace">Bank (2.0%)</text>
                      {/* GBP -> EUR (Direct Bank Wire 1.8%) */}
                      <path d="M 444 205 C 480 215, 520 180, 542 128" stroke="rgba(121, 168, 145, 0.45)" strokeWidth="1.8" strokeDasharray="4,4" fill="none" markerEnd="url(#arrow-mut)" />
                      <rect x="472" y="185" width="80" height="20" rx="10" fill="#072218" stroke="rgba(121, 168, 145, 0.4)" strokeWidth="1" />
                      <text x="512" y="199" fill="#A9D6BF" fontSize="9" textAnchor="middle" fontFamily="monospace">Bank (1.8%)</text>
                      {/* ── Highlighted Optimal Path (Wise Route) ── */}
                      {/* Leg 1: INR -> GBP via Wise (0.40%) */}
                      <path d="M 119 235 C 190 270, 300 265, 374 225" stroke="#22C55E" strokeWidth="3.5" fill="none" markerEnd="url(#arrow-opt)" filter="url(#opt-glow)" className="nrg-path-optimal" />
                      <rect x="206" y="258" width="94" height="22" rx="11" fill="#072218" stroke="#22C55E" strokeWidth="1.4" />
                      <text x="253" y="273" fill="#7EE8B8" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="monospace">Wise (0.40%)</text>
                      {/* Leg 2: GBP -> EUR via Wise (0.35%) */}
                      <path d="M 432 186 C 458 145, 488 125, 530 110" stroke="#22C55E" strokeWidth="3.5" fill="none" markerEnd="url(#arrow-opt)" filter="url(#opt-glow)" className="nrg-path-optimal" />
                      <rect x="432" y="126" width="94" height="22" rx="11" fill="#072218" stroke="#22C55E" strokeWidth="1.4" />
                      <text x="479" y="141" fill="#7EE8B8" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="monospace">Wise (0.35%)</text>
                      {/* ── Currency Nodes ── */}
                      {/* Node 1: INR (Source) */}
                      <g className="nrg-node-group" tabIndex="0" role="button" aria-label="INR Currency Node" onMouseEnter={() => setHoverNode('INR')} onMouseLeave={() => setHoverNode(null)}>
                        <circle cx="85" cy="235" r="34" className="nrg-node-circle" fill="#072218" stroke="#22C55E" strokeWidth="2.5" />
                        <text x="85" y="226" fontSize="18" textAnchor="middle">🇮🇳</text>
                        <text x="85" y="246" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle">INR</text>
                        <text x="85" y="260" fill="#7EE8B8" fontSize="9.5" textAnchor="middle" fontFamily="monospace">₹1,00,000</text>
                      </g>
                      {/* Node 2: USD (Hub) */}
                      <g className="nrg-node-group" tabIndex="0" role="button" aria-label="USD Currency Node" onMouseEnter={() => setHoverNode('USD')} onMouseLeave={() => setHoverNode(null)}>
                        <circle cx="230" cy="80" r="32" className="nrg-node-circle" fill="#0B3B2A" stroke="#BFDDCD" strokeWidth="1.8" />
                        <text x="230" y="72" fontSize="17" textAnchor="middle">🇺🇸</text>
                        <text x="230" y="91" fill="#F3FBF6" fontSize="12.5" fontWeight="700" textAnchor="middle">USD</text>
                        <text x="230" y="104" fill="#A9D6BF" fontSize="9" textAnchor="middle" fontFamily="monospace">Global Hub</text>
                      </g>
                      {/* Node 3: GBP (Optimal Intermediary Relay) */}
                      <g className="nrg-node-group" tabIndex="0" role="button" aria-label="GBP Currency Node" onMouseEnter={() => setHoverNode('GBP')} onMouseLeave={() => setHoverNode(null)}>
                        <circle cx="410" cy="220" r="36" className="nrg-node-circle" fill="#0F5138" stroke="#22C55E" strokeWidth="2.8" />
                        <text x="410" y="211" fontSize="18" textAnchor="middle">🇬🇧</text>
                        <text x="410" y="232" fill="#FFFFFF" fontSize="13.5" fontWeight="700" textAnchor="middle">GBP</text>
                        <text x="410" y="247" fill="#9FE870" fontSize="9.5" fontWeight="600" textAnchor="middle" fontFamily="monospace">Optimal Hub</text>
                      </g>
                      {/* Node 4: EUR (Target Destination) */}
                      <g className="nrg-node-group" tabIndex="0" role="button" aria-label="EUR Currency Node" onMouseEnter={() => setHoverNode('EUR')} onMouseLeave={() => setHoverNode(null)}>
                        <circle cx="560" cy="95" r="34" className="nrg-node-circle" fill="#072218" stroke="#22C55E" strokeWidth="2.5" />
                        <text x="560" y="86" fontSize="18" textAnchor="middle">🇪🇺</text>
                        <text x="560" y="106" fill="#FFFFFF" fontSize="13.5" fontWeight="700" textAnchor="middle">EUR</text>
                        <text x="560" y="120" fill="#7EE8B8" fontSize="9.5" textAnchor="middle" fontFamily="monospace">Target</text>
                      </g>
                    </svg>
                  </div>
                  {/* Legend Strip */}
                  <div className="nrg-legend-strip">
                    <div className="nrg-legend-item">
                      <span className="nrg-legend-line optimal" />
                      {' '}
                      <span>Optimal Route (Wise • 0.75% Total Fee)</span>
                    </div>
                    <div className="nrg-legend-item">
                      <span className="nrg-legend-line alternative" />
                      {' '}
                      <span>Alternative (Bank/PayPal • 1.8% – 3.8%)</span>
                    </div>
                  </div>
                  {/* Compact Route Summary Bar */}
                  <div className="nrg-route-summary-bar">
                    {hoverNode ? (
                      <>
                        <span>Node: <strong>{hoverNode}</strong></span>{' '}
                        <span style={{ color: 'var(--accent-lime)' }}>{NODE_TIPS[hoverNode]}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          Path:{' '}
                          <strong>INR ➔ GBP ➔ EUR</strong>
                        </span>{' '}
                        <span style={{ color: 'var(--accent-lime)', fontWeight: '700' }}>+2.85% Extra Yield vs Bank Wire</span>{' '}
                        <span style={{ opacity: '0.85' }}>2 Hops · Latency &lt; 45ms</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* Story 2: Make Your Transfer Count */}
        <section className="story-section">
          <div className="container">
            <div className="story-grid reversed">
              <div className="story-content">
                <span className="section-tag">Efficiency Engine</span>
                <h2>Make Every Transfer Count</h2>
                <p className="story-lead">
                  Save up to 45% when you route international payments through optimized liquidity pairs. Lightning-fast and completely transparent.
                </p>
                <ul className="story-feature-list">
                  <li className="story-feature-item">
                    <div className="story-feature-icon">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="story-feature-text">
                      <h4>Pay international education costs</h4>
                      <p>Send university tuition without losing hundreds in bank conversion markups.</p>
                    </div>
                  </li>
                  <li className="story-feature-item">
                    <div className="story-feature-icon">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="story-feature-text">
                      <h4>Support overseas family & medical expenses</h4>
                      <p>Ensure that maximum funds reach your loved ones with minimal fee erosion.</p>
                    </div>
                  </li>
                </ul>
                <Link to="/signup" className="btn-dark">Create Free Account</Link>
              </div>
              {/* Visual Container: Native Capabilities Feature Showcase */}
              <div className="story-visual-container has-native-ui" id="featuresShowcaseContainer">
                <div className="native-features-showcase-panel" role="region" aria-label="BypassFX Capabilities Feature Showcase">
                  {/* Top Header */}
                  <div className="nfs-header">
                    <div className="fallback-badge-row">
                      <span className="fallback-pill">CAPABILITY MATRIX</span>
                      {' '}
                      <span className="fallback-live-indicator">
                        <span className="pulse-dot" />
                        {' '}REAL-TIME ENGINE
                      </span>
                    </div>
                    <div className="fallback-route-code" style={{ color: 'var(--accent-lime)' }}>BypassFX Core Engine</div>
                  </div>
                  {/* Spacious 2x2 Feature Grid */}
                  <div className="nfs-grid">
                    {/* Feature 1 */}
                    <div className="nfs-card">
                      <div className="nfs-card-head">
                        <div className="nfs-card-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                          </svg>
                        </div>
                        <span className="nfs-card-tag">Frankfurter API</span>
                      </div>
                      <h4>Live FX Rates</h4>
                      <p>
                        Real-time European Central Bank rates refreshed continuously with zero hidden bank markup.
                      </p>
                    </div>
                    {/* Feature 2 */}
                    <div className="nfs-card">
                      <div className="nfs-card-head">
                        <div className="nfs-card-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                          </svg>
                        </div>
                        <span className="nfs-card-tag">Corridor Scan</span>
                      </div>
                      <h4>Smart Route Discovery</h4>
                      <p>
                        Compares direct wire options against multi-provider corridors across Wise, Revolut, and Bank Wire.
                      </p>
                    </div>
                    {/* Feature 3 */}
                    <div className="nfs-card">
                      <div className="nfs-card-head">
                        <div className="nfs-card-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                          </svg>
                        </div>
                        <span className="nfs-card-tag">Dijkstra v2.4</span>
                      </div>
                      <h4>DFS-Based Pathfinding</h4>
                      <p>
                        Hop-bounded traversal algorithm engineered for optimal capital retention across currency legs.
                      </p>
                    </div>
                    {/* Feature 4 */}
                    <div className="nfs-card">
                      <div className="nfs-card-head">
                        <div className="nfs-card-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="17 1 21 5 17 9" />
                            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                            <polyline points="7 23 3 19 7 15" />
                            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                          </svg>
                        </div>
                        <span className="nfs-card-tag">1 - 3 Hops</span>
                      </div>
                      <h4>Multi-Hop Arbitrage</h4>
                      <p>
                        Chains currency conversions through high-liquidity global routing hubs like USD, EUR, and GBP.
                      </p>
                    </div>
                  </div>
                  {/* Footer Verification Metrics */}
                  <div className="nfs-footer-metrics">
                    <div>
                      <div className="nfs-metric-num">100%</div>
                      <div className="nfs-metric-lbl">Mid-Market Rate</div>
                    </div>
                    <div>
                      <div className="nfs-metric-num">+2.4% – 4.5%</div>
                      <div className="nfs-metric-lbl">Typical Added Savings</div>
                    </div>
                    <div>
                      <div className="nfs-metric-num">&lt; 45ms</div>
                      <div className="nfs-metric-lbl">Graph Traversal</div>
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
