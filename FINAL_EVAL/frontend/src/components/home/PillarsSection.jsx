export default function PillarsSection() {
  return (
    <>
        <section className="pillars-section">
          <div className="container">
            <div className="pillars-grid">
              {/* Pillar 1 */}
              <div className="pillar-card">
                <div className="pillar-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M16 8l-8 8" />
                    <path d="M16 16V8H8" />
                  </svg>
                </div>
                <div className="pillar-content">
                  <h3>Multi-Hop Graph Arbitrage</h3>
                  <p>
                    Routing capital through liquid intermediary currencies to bypass direct high-margin corridors.
                  </p>
                </div>
              </div>
              {/* Pillar 2 */}
              <div className="pillar-card">
                <div className="pillar-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <div className="pillar-content">
                  <h3>Zero Hidden Bank Spreads</h3>
                  <p>
                    Compare verified provider fees side-by-side with transparent breakdown before every transfer.
                  </p>
                </div>
              </div>
              {/* Pillar 3 */}
              <div className="pillar-card">
                <div className="pillar-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="pillar-content">
                  <h3>Real-Time Live Rates</h3>
                  <p>
                    Always benchmarked against real mid-market exchange rates without markup or legacy delays.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
