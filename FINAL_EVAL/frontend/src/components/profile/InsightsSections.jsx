import { Link } from 'react-router-dom';
import { ACHIEVEMENTS, buildCurrencyBars, buildHeatmap } from '../../utils/profileStats';

/** Achievements & Badges card. Badges render only once history has loaded (as in CE-2). */
export function AchievementsCard({ items, loaded }) {
  const results = loaded ? ACHIEVEMENTS.map((a) => ({ ...a, earned: a.check(items) })) : [];
  const unlocked = results.filter((a) => a.earned).length;

  return (
    <section className="achievements-section">
      <div className="info-card">
        <div className="card-header">
          <div>
            <h2>Achievements & Badges</h2>
            <p className="section-subtitle">Unlock badges by using BypassFX actively</p>
          </div>
          <span className="badge-count-pill" id="badgeCountPill">{`${unlocked} / ${ACHIEVEMENTS.length} Unlocked`}</span>
        </div>
        <div className="badges-grid" id="badgesGrid">
          {results.map((ach) => (
            <div key={ach.id} className={`badge-item ${ach.earned ? 'earned' : 'locked'}`}>
              <div className="badge-icon">{ach.icon}</div>
              <div className="badge-info">
                <div className="badge-title">{ach.title}</div>
                <div className="badge-desc">{ach.desc}</div>
              </div>
              {ach.earned ? <div className="badge-check">✓</div> : <div className="badge-lock">🔒</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Activity heatmap + top currencies bar chart. */
export function AnalyticsRow({ items, loaded }) {
  const weeks = loaded ? buildHeatmap(items) : [];
  const bars = loaded ? buildCurrencyBars(items) : [];

  return (
    <section className="analytics-row">
      {/* Activity Heatmap */}
      <div className="info-card analytics-card">
        <div className="card-header">
          <div>
            <h2>Activity Heatmap</h2>
            <p className="section-subtitle">Your conversion activity over the past 10 weeks</p>
          </div>
          <span className="heatmap-legend">
            <span className="hm-dot" style={{ background: 'var(--border)' }} />
            {' '}Low{' '}
            <span className="hm-dot" style={{ background: '#16a34a88' }} />{' '}
            <span className="hm-dot" style={{ background: 'var(--accent)' }} />
            {' '}High
          </span>
        </div>
        <div className="heatmap-container" id="heatmapContainer">
          {weeks.map((cells, w) => (
            <div className="hm-week" key={w}>
              {cells.map((c) => (
                <div
                  key={c.key}
                  className={`hm-cell level-${c.level}`}
                  title={`${c.key}: ${c.count} conversion${c.count !== 1 ? 's' : ''}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="heatmap-days">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
          <span>Sun</span>
        </div>
      </div>
      {/* Top Currencies Bar Chart */}
      <div className="info-card analytics-card">
        <div className="card-header">
          <div>
            <h2>Top Currencies Used</h2>
            <p className="section-subtitle">Based on your conversion history</p>
          </div>
          <Link to="/#converterSection" className="link-green">Convert →</Link>
        </div>
        <div className="currency-bars" id="currencyBarsContainer">
          {loaded && bars.length === 0 && <div className="bars-empty">No history yet. Start converting!</div>}
          {bars.map((b) => (
            <div className="cur-bar-row" key={b.code}>
              <div className="cur-bar-label">
                <span className="cur-bar-flag">{b.meta.flag}</span>{' '}
                <span className="cur-bar-code">{b.code}</span>{' '}
                <span className="cur-bar-name">{b.meta.name}</span>
              </div>
              <div className="cur-bar-track">
                <div className="cur-bar-fill" style={{ width: `${b.pct}%` }} />
              </div>
              <span className="cur-bar-count">{b.count}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
