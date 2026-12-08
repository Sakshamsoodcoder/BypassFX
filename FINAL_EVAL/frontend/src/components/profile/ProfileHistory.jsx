import { Fragment, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ISO_MAP, fmtAmt } from '../../utils/profileStats';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'optimal', label: 'Optimal' },
  { key: 'direct', label: 'Direct' }
];

const ClockIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

function FlagImg({ code }) {
  const iso = (ISO_MAP[code] || code.slice(0, 2)).toLowerCase();
  return (
    <img
      src={`https://flagcdn.com/w40/${iso}.png`}
      width="20"
      height="14"
      alt={code}
      style={{ borderRadius: '2px', verticalAlign: 'middle', marginRight: '3px' }}
    />
  );
}

function HistoryCard({ item, onRerun }) {
  const d = new Date(item.createdAt || item.date);
  const dateStr = isNaN(d) ? 'Recent' : d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const hasSavings = item.savings > 0;
  const routeText = item.route || `${item.from} ➔ ${item.to}`;

  return (
    <div className="history-card-item">
      <div className="history-card-left">
        <div className="history-card-details">
          <div className="history-card-path">
            <span><FlagImg code={item.from} /> {item.from}</span>{' '}
            <span style={{ color: 'var(--accent)' }}>➔</span>{' '}
            <span><FlagImg code={item.to} /> {item.to}</span>
            {hasSavings && <>{' '}<span className="savings-badge-inline">Optimal</span></>}
          </div>
          <div className="history-card-meta">
            <span>{dateStr}</span>{' '}
            <span className="sep">•</span>{' '}
            <span>Route: <strong>{routeText}</strong></span>
            {item.provider && <>{' '}<span className="sep">•</span><span>{item.provider}</span></>}
          </div>
        </div>
      </div>
      <div className="history-card-right">
        <div className="history-card-numbers">
          <div className="history-card-to">{fmtAmt(item.toAmount, item.to)} {item.to}</div>
          <div className="history-card-from">Sent: {fmtAmt(item.fromAmount, item.from)} {item.from}</div>
        </div>{' '}
        <span className={`history-savings-pill ${hasSavings ? '' : 'neutral'}`}>
          {hasSavings ? `+${fmtAmt(item.savings, item.to)} Saved` : 'Direct'}
        </span>{' '}
        <button type="button" className="btn-rerun-profile" data-from={item.from} data-to={item.to} data-amount={item.fromAmount} onClick={onRerun}>
          ↺ Re-run
        </button>
      </div>
    </div>
  );
}

/** Conversion history card with All / Optimal / Direct filters, clear and Re-run. */
export default function ProfileHistory({ items, loaded, onClear }) {
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  let filtered = items;
  if (filter === 'optimal') filtered = items.filter((i) => (i.savings || 0) > 0);
  if (filter === 'direct') filtered = items.filter((i) => !(i.savings > 0));

  // Re-run hands the corridor to the home converter (CE-2 used localStorage presets)
  const rerun = (item) => navigate('/#converterSection', {
    state: { preset: { from: item.from, to: item.to, amount: item.fromAmount } }
  });

  return (
    <section className="history-section-profile">
      <div className="info-card">
        <div className="card-header">
          <div>
            <h2>Conversion History</h2>
            <p className="section-subtitle">Real-time log of your past currency conversions and savings</p>
          </div>
          <div className="history-actions-head">
            <div className="history-filter-group">
              {FILTERS.map((f, i) => (
                <Fragment key={f.key}>
                  {i > 0 && ' '}
                  <button className={`hist-filter-btn${filter === f.key ? ' active' : ''}`} data-filter={f.key} onClick={() => setFilter(f.key)}>
                    {f.label}
                  </button>
                </Fragment>
              ))}
            </div>
            <button
              type="button"
              className="btn-clear-history-pill"
              id="btnClearProfileHistory"
              style={{ display: loaded && filtered.length ? 'inline-flex' : 'none' }}
              onClick={onClear}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              {' '}Clear
            </button>{' '}
            <Link to="/#converterSection" className="btn-new-convert">+ New</Link>
          </div>
        </div>
        {/* History List Container */}
        <div id="profileHistoryContainer" className="profile-history-container">
          {!loaded ? (
            <div className="profile-history-empty">
              <ClockIcon />
              <p>No conversions yet. Run your first multi-hop arbitrage calculation to see your log here.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="profile-history-empty">
              <ClockIcon />
              <p>{filter !== 'all' ? `No ${filter} conversions found.` : 'No conversions yet. Run your first calculation!'}</p>
            </div>
          ) : (
            filtered.map((item, i) => <HistoryCard key={item._id || item.id || i} item={item} onRerun={() => rerun(item)} />)
          )}
        </div>
      </div>
    </section>
  );
}
