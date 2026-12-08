import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/profileStats';

const TICKER_PAIRS = [
  ['USD/INR', 't-usdinr'], ['EUR/USD', 't-eurusd'], ['GBP/USD', 't-gbpusd'], ['USD/JPY', 't-usdjpy'],
  ['AUD/USD', 't-audusd'], ['USD/CHF', 't-usdchf'], ['USD/CAD', 't-usdcad'], ['USD/SGD', 't-usdsgd']
];

const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

function Avatar({ account }) {
  if (!account) return '?';
  if (account.fromApi && account.avatar) {
    return <img src={account.avatar} alt={account.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />;
  }
  // the session fallback path in CE-2 does not upper-case the initials
  return initialsOf(account.name, account.fromApi || account.edited);
}

export default function ProfileHero({ account, ticker, onEdit }) {
  const google = account?.fromApi && account.authProvider === 'google';
  return (
    <section className="profile-hero">
      {/* Live ticker strip */}
      <div className="ticker-strip" id="tickerStrip" aria-label="Live rates ticker">
        <div className="ticker-inner" id="tickerInner">
          {TICKER_PAIRS.map(([label, id], i) => (
            <Fragment key={id}>
              {i > 0 && ' '}
              <span className="ticker-item">
                {label}{' '}
                <strong id={id}>{ticker ? ticker[id] : '—'}</strong>
              </span>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="hero-body">
        <div className="hero-left">
          <div className="avatar-ring">
            <div className="avatar" id="userAvatar"><Avatar account={account} /></div>
            <div className="avatar-status-dot" title="Online" />
          </div>
          <div className="hero-info">
            <div className="hero-name-row">
              <h1 id="userName">{account ? account.name : 'Loading…'}</h1>
              <span className="verified-badge" title="Verified Account">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
                  <polyline points="22 4 12 14.01 9 11.01" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {' '}Verified
              </span>
            </div>
            <p className="role" id="userRole">Currency Explorer • Pro Member</p>
            <div className="hero-meta-chips">
              <span className="meta-chip">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {' '}Member since{' '}
                <span id="userJoined">{account?.fromApi ? account.joined : '—'}</span>
              </span>{' '}
              <span className="meta-chip" id="authProviderChip">
                <LockIcon />
                {' '}{account?.fromApi ? (google ? '🔵 Google Auth' : '🔒 Local Auth') : 'Local Auth'}
              </span>
            </div>
          </div>
        </div>
        <div className="hero-actions">
          <button className="btn-outline-light" id="btnEditProfile" type="button" onClick={onEdit}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            {' '}Edit Profile
          </button>{' '}
          <Link to="/rates" className="btn-glow-green">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
            {' '}Live Rates
          </Link>
        </div>
      </div>
    </section>
  );
}
