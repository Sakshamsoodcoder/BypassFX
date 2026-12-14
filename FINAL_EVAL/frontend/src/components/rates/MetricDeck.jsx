import { formatRate } from '../../services/marketData';

const ARBITRAGE_GAIN = ((0.9955 - 0.9700) / 0.9700 * 100).toFixed(2);

/** Top 5-metric intelligence deck (CE-2 updateUIElements, section 1). */
export default function MetricDeck({ state: s }) {
  const cur = s.target;
  const rate = s.currentRate;
  const dayOpen = s.dayOpenRate || rate;
  const delta = rate - dayOpen;
  const deltaPct = dayOpen > 0 ? ((delta / dayOpen) * 100).toFixed(2) : '0.00';
  const isUp = delta >= 0;
  const volatility = rate > 0 ? (((s.sessionHigh - s.sessionLow) / rate) * 100).toFixed(2) : '0.00';

  return (
    <section className="metric-deck-grid" id="metricDeckGrid">
      {/* Metric 1: Live Rate */}
      <div className="metric-deck-card primary">
        <div className="metric-card-label">
          <span>Live Mid-Market Rate</span>{' '}
          <span className="live-stream-badge" id="streamBadge">STREAMING</span>
        </div>
        <div className="metric-card-value-row">
          <span className="metric-big-num" id="deckLiveRate">{formatRate(rate, cur)}</span>{' '}
          <span className="metric-quote-cur" id="deckTargetCode">{cur}</span>
        </div>
        <div className="metric-card-footer">
          <span className={`change-pill ${isUp ? 'up' : 'down'}`} id="deckLiveChange">{`${isUp ? '+' : ''}${deltaPct}%`}</span>{' '}
          <span className="footer-note">vs 24h open</span>
        </div>
      </div>
      {/* Metric 2: 24H High */}
      <div className="metric-deck-card">
        <div className="metric-card-label">
          <span>24H Peak High</span>{' '}
          <span className="stat-glyph">▲</span>
        </div>
        <div className="metric-card-value-row">
          <span className="metric-big-num" id="deckHighRate">{formatRate(s.sessionHigh, cur)}</span>
        </div>
        <div className="metric-card-footer">
          <span className="footer-note">Session Ceiling</span>
        </div>
      </div>
      {/* Metric 3: 24H Low */}
      <div className="metric-deck-card">
        <div className="metric-card-label">
          <span>24H Floor Low</span>{' '}
          <span className="stat-glyph down">▼</span>
        </div>
        <div className="metric-card-value-row">
          <span className="metric-big-num" id="deckLowRate">{formatRate(s.sessionLow, cur)}</span>
        </div>
        <div className="metric-card-footer">
          <span className="footer-note">Session Support</span>
        </div>
      </div>
      {/* Metric 4: Corridor Volatility */}
      <div className="metric-deck-card">
        <div className="metric-card-label">
          <span>Corridor Volatility</span>{' '}
          <span className="stat-glyph">⚡</span>
        </div>
        <div className="metric-card-value-row">
          <span className="metric-big-num" id="deckVolatility">{`${volatility}%`}</span>
        </div>
        <div className="metric-card-footer">
          <span className="change-pill neutral">Low Volatility</span>
        </div>
      </div>
      {/* Metric 5: Bypass Arbitrage Yield */}
      <div className="metric-deck-card highlight">
        <div className="metric-card-label">
          <span>Bypass Arbitrage Gain</span>{' '}
          <span className="stat-glyph green">★</span>
        </div>
        <div className="metric-card-value-row">
          <span className="metric-big-num green" id="deckArbitrageYield">{`+${ARBITRAGE_GAIN}%`}</span>
        </div>
        <div className="metric-card-footer">
          <span className="change-pill up">vs Traditional Wire</span>
        </div>
      </div>
    </section>
  );
}
