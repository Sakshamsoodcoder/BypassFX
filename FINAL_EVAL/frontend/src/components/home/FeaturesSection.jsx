export default function FeaturesSection() {
  return (
    <>
        <section className="features-section" id="featuresSection">
          <div className="container">
            <div className="section-head">
              <span className="section-tag">Core Capabilities</span>
              <h2>Engineered for Maximum Capital Efficiency</h2>
              <p>Everything you need to outsmart predatory currency conversion margins.</p>
            </div>
            <div className="features-grid">
              {/* Feature 1 */}
              <div className="feature-card-item">
                <div className="feature-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <h3>Live Rates</h3>
                <p>Get instant mid-market exchange rate data refreshed continuously with zero delay.</p>
              </div>
              {/* Feature 2 */}
              <div className="feature-card-item">
                <div className="feature-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </div>
                <h3>Multi-Hop Routes</h3>
                <p>
                  Compare direct conversions against multi-step pathways through high-liquidity currency hubs.
                </p>
              </div>
              {/* Feature 3 */}
              <div className="feature-card-item">
                <div className="feature-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <line x1="12" y1="8" x2="12" y2="16" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                </div>
                <h3>Fee Optimization</h3>
                <p>
                  Factor in variable percentage commissions and fixed transfer fees across multiple providers.
                </p>
              </div>
              {/* Feature 4 */}
              <div className="feature-card-item">
                <div className="feature-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </div>
                <h3>Smart Path Finding</h3>
                <p>
                  Utilize a modified Dijkstra-style algorithm designed specifically for capital maximization.
                </p>
              </div>
              {/* Feature 5 */}
              <div className="feature-card-item">
                <div className="feature-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                </div>
                <h3>Local History</h3>
                <p>
                  Keep your recent arbitrage calculations saved right in your browser for quick re-execution.
                </p>
              </div>
              {/* Feature 6 */}
              <div className="feature-card-item">
                <div className="feature-card-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                    <path d="M2 12h20" />
                  </svg>
                </div>
                <h3>Global Hub Network</h3>
                <p>Connect corridors between North America, Europe, the Asia-Pacific, and the Middle East.</p>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
