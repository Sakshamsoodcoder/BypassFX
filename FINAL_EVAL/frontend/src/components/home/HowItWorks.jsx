export default function HowItWorks() {
  return (
    <>
        <section className="how-it-works-section" id="howItWorksSection">
          <div className="container">
            <div className="section-head">
              <span className="section-tag">Algorithm Process</span>
              <h2>How BypassFX Finds a Better Route</h2>
              <p>
                Traditional banks charge high markups on direct conversions. BypassFX uses mathematical graph pathfinding to uncover hidden arbitrage paths.
              </p>
            </div>
            <div className="steps-grid">
              {/* Step 01 */}
              <div className="step-card">
                <div className="step-num">01</div>
                <h3>Enter Your Amount</h3>
                <p>Choose your source and target currency, and specify how much you want to transfer.</p>
              </div>
              {/* Step 02 */}
              <div className="step-card">
                <div className="step-num">02</div>
                <h3>Explore Conversion Paths</h3>
                <p>The application checks all possible multi-hop routes across global currency hubs.</p>
              </div>
              {/* Step 03 */}
              <div className="step-card">
                <div className="step-num">03</div>
                <h3>Account for Fees</h3>
                <p>
                  Each route considers real-time exchange rates, fixed fees, and provider percentage markups.
                </p>
              </div>
              {/* Step 04 */}
              <div className="step-card">
                <div className="step-num">04</div>
                <h3>Find the Best Route</h3>
                <p>The graph algorithm identifies the highest-yield, lowest-cost conversion path instantly.</p>
              </div>
            </div>
          </div>
        </section>
    </>
  );
}
