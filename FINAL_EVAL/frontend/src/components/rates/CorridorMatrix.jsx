import { Fragment } from 'react';
import { getCurrencyMeta } from '../../data/currencies';
import { formatRate } from '../../services/marketData';
import Flag from '../common/Flag';

const FILTERS = [
  { key: 'all', label: 'All Corridors' },
  { key: 'majors', label: 'Major Hubs' },
  { key: 'apac', label: 'Asia-Pacific' },
  { key: 'americas', label: 'Americas' }
];

/** Inline SVG trendline (CE-2 generateSvgSparkline). */
function Sparkline({ points, type }) {
  const width = 100;
  const height = 28;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const isUp = type === 'up';
  return (
    <svg className="sparkline-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={`M ${coords[0]} L ${coords.join(' L ')} L ${width},${height} L 0,${height} Z`} fill={isUp ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)'} />
      <path d={`M ${coords.join(' L ')}`} fill="none" stroke={isUp ? '#16A34A' : '#DC2626'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function CorridorMatrix({ rows, activeFilter, onFilter, onSelect }) {
  return (
    <section className="corridor-matrix-section">
      <div className="matrix-header-row">
        <div>
          <span className="section-tag">Global Liquidity</span>
          <h2>Corridor Performance & Arbitrage Matrix</h2>
          <p>
            Live rates, daily spreads, and 7-day trendlines across major international currency corridors.
          </p>
        </div>
        {/* Corridor Category Tabs */}
        <div className="matrix-filter-tabs">
          {FILTERS.map((f, i) => (
            <Fragment key={f.key}>
              {i > 0 && ' '}
              <button
                type="button"
                className={`matrix-tab-btn${activeFilter === f.key ? ' active' : ''}`}
                data-filter={f.key}
                onClick={() => onFilter(f.key)}
              >
                {f.label}
              </button>
            </Fragment>
          ))}
        </div>
      </div>
      {/* Table Container */}
      <div className="corridor-table-wrapper">
        <table className="corridor-table" id="corridorTable">
          <thead>
            <tr>
              <th>Corridor Pair</th>
              <th>Mid-Market Rate</th>
              <th>24H Change</th>
              <th>24H Session Range</th>
              <th>Cheapest Path</th>
              <th>7-Day Trend</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody id="corridorTableBody">
            {rows.map((item) => {
              const baseMeta = getCurrencyMeta(item.base);
              const targetMeta = getCurrencyMeta(item.target);
              const up = item.changeVal >= 0;
              return (
                <tr key={`${item.base}_${item.target}`} data-base={item.base} data-target={item.target} onClick={() => onSelect(item.base, item.target)}>
                  <td className="col-pair">
                    <div className="corridor-pair-cell">
                      <div className="pair-flags">
                        <span><Flag meta={baseMeta} height={16} /></span>
                        <span><Flag meta={targetMeta} height={16} /></span>
                      </div>
                      <div className="pair-names">
                        <span className="pair-symbol">{item.base} / {item.target}</span>
                        <span className="pair-fullname">{baseMeta.name} → {targetMeta.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="col-rate">
                    <span className="mono-rate">{formatRate(item.rate, item.target)}</span>
                  </td>
                  <td className="col-change">
                    <span className={`change-pill ${up ? 'up' : 'down'}`}>{`${up ? '+' : ''}${item.changeVal.toFixed(2)}%`}</span>
                  </td>
                  <td className="col-range">
                    <div className="range-bar-cell">
                      <div className="range-labels">
                        <span>{item.lowRange}</span>
                        <span>{item.highRange}</span>
                      </div>
                      <div className="range-track">
                        <div className="range-fill" style={{ width: `${item.fillPct}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="col-route">
                    <span className="badge-cheapest-path">
                      <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                      </svg>
                      {' '}{item.bestRoute}
                    </span>
                  </td>
                  <td className="col-sparkline">
                    <Sparkline points={item.sparkPoints} type={item.sparklineType} />
                  </td>
                  <td className="col-action" style={{ textAlign: 'right' }}>
                    <button type="button" className="btn-table-action" data-base={item.base} data-target={item.target}>
                      <span>Analyze</span>{' '}
                      <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
                        <path d="M4.167 10h11.666M10.833 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
