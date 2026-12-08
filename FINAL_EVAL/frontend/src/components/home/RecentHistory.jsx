import { getCurrencyMeta } from '../../data/currencies';
import { formatCurrencyAmount } from '../../utils/format';
import Flag from '../common/Flag';

/** "Recent Arbitrage Lookups" — last 6 MongoDB records (CE-2 home.js renderHistorySection). */
export default function RecentHistory({ items, onRerun, onClear }) {
  const list = items.slice(0, 6);

  return (
    <section className="history-section" id="historySection">
      <div className="container">
        <div className="history-card-wrap">
          <div className="history-header-row">
            <div>
              <span className="section-tag" style={{ marginBottom: '8px' }}>Saved Calculations</span>
              <h3>Recent Arbitrage Lookups</h3>
            </div>
            <button type="button" className="btn-clear-history" id="btnClearHistory"
              style={{ display: list.length ? 'inline-flex' : 'none' }} onClick={onClear}>
              Clear Log
            </button>
          </div>
          <div className="history-list-items" id="historyContainer">
            {list.length === 0 ? (
              <div className="history-empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <p>No recent conversions yet. Calculate your first route above to see your log.</p>
              </div>
            ) : list.map((item) => {
              const fromMeta = getCurrencyMeta(item.from);
              const toMeta = getCurrencyMeta(item.to);
              const dateObj = new Date(item.createdAt || item.date);
              const dateStr = isNaN(dateObj) ? 'Recent' : dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
              return (
                <div key={item._id || `${item.from}-${item.to}-${item.createdAt}`} className="history-row-item">
                  <div className="history-item-left">
                    <div>
                      <div className="history-path-badge">
                        <Flag meta={fromMeta} /> {item.from} → <Flag meta={toMeta} /> {item.to}
                      </div>
                      <div className="history-date">{dateStr} · Route: {item.route || `${item.from} → ${item.to}`}</div>
                    </div>
                  </div>
                  <div className="history-item-right">
                    <div style={{ textAlign: 'right' }}>
                      <div className="history-final-val">{toMeta.symbol}{formatCurrencyAmount(item.toAmount, item.to)} {item.to}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Sent: {fromMeta.symbol}{formatCurrencyAmount(item.fromAmount, item.from)}</div>
                    </div>
                    <button type="button" className="btn-rerun" data-from={item.from} data-to={item.to} data-amount={item.fromAmount}
                      onClick={() => onRerun(item.from, item.to, item.fromAmount)}>
                      Re-run
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
