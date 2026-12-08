import { computeStreak, topCorridor, totalSavedLabel } from '../../utils/profileStats';

/**
 * Five stat cards. `items` is the live list; `loadedHistory` is the list as first
 * loaded — CE-2's "clear history" resets conversions, savings and routes but
 * leaves the top corridor and streak cards untouched, which is kept here.
 */
export default function StatsRow({ items, loadedHistory, loaded }) {
  const streak = loaded ? computeStreak(loadedHistory) : null;
  const streakSub = streak >= 7 ? '🔥 On fire!' : streak >= 3 ? '💪 Keep it up!' : 'Keep converting!';

  return (
    <section className="stats-row">
      <div className="stat-card">
        <div className="stat-icon-wrap" style={{ '--ic': '#4ADE80' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <div className="stat-label">TOTAL CONVERSIONS</div>
        <div className="stat-value" id="totalConversions">{items.length}</div>
        <div className="stat-sub" id="statSubConv">All time</div>
      </div>
      <div className="stat-card">
        <div className="stat-icon-wrap" style={{ '--ic': '#34D399' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </div>
        <div className="stat-label">TOTAL SAVED</div>
        <div className="stat-value text-green" id="bestSavings">{totalSavedLabel(items)}</div>
        <div className="stat-sub">vs bank rate</div>
      </div>
      <div className="stat-card">
        <div className="stat-icon-wrap" style={{ '--ic': '#60A5FA' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div className="stat-label">TOP CORRIDOR</div>
        <div className="stat-value" id="statTopCorridor" style={{ fontSize: '16px', marginTop: '4px' }}>{topCorridor(loadedHistory)}</div>
        <div className="stat-sub">Most used pair</div>
      </div>
      <div className="stat-card">
        <div className="stat-icon-wrap" style={{ '--ic': '#F59E0B' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
        <div className="stat-label">ROUTES EXPLORED</div>
        <div className="stat-value" id="routesExplored">{new Set(items.map((i) => `${i.from}-${i.to}`)).size || 0}</div>
        <div className="stat-sub">Unique routes</div>
      </div>
      <div className="stat-card">
        <div className="stat-icon-wrap" style={{ '--ic': '#A78BFA' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
        </div>
        <div className="stat-label">ACTIVE STREAK</div>
        <div className="stat-value" id="streakDays">
          {loaded ? streak : '0\n'}
          <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-secondary)' }}>{loaded ? ' days' : 'days'}</span>
        </div>
        <div className="stat-sub" id="streakSub">{loaded ? streakSub : 'Keep converting!'}</div>
      </div>
    </section>
  );
}
