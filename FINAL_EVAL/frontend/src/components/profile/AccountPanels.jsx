import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const CopyIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

/** Account information + Security & Access cards. */
export default function AccountPanels({ account }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const google = account?.fromApi && account.authProvider === 'google';

  const copyId = () => {
    const id = account?.id ? String(account.id).slice(-8).toUpperCase() : 'N/A';
    navigator.clipboard.writeText('FX-' + id).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    }).catch(() => { alert('User ID: FX-' + id); });
  };

  return (
    <section className="content-grid">
      {/* Left: Account Info */}
      <div className="info-card">
        <h2>Account Information</h2>
        <div className="info-list">
          <div className="info-row">
            <span className="info-key">Full Name</span>{' '}
            <span className="info-val font-bold" id="infoName">{account ? account.name : '—'}</span>
          </div>
          <div className="info-row">
            <span className="info-key">Email Address</span>{' '}
            <span className="info-val font-bold" id="infoEmail">{account ? (account.email || '—') : '—'}</span>
          </div>
          <div className="info-row">
            <span className="info-key">Account Tier</span>{' '}
            <span className="info-val">
              <span className="tier-badge">⭐ Pro Arbitrage Member</span>
            </span>
          </div>
          <div className="info-row">
            <span className="info-key">Default Base</span>{' '}
            <span className="info-val font-bold">INR (Indian Rupee)</span>
          </div>
          <div className="info-row">
            <span className="info-key">Data Privacy</span>{' '}
            <span className="info-val text-green font-bold">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              {' '}Encrypted & Secure
            </span>
          </div>
          <div className="info-row">
            <span className="info-key">Member Since</span>{' '}
            <span className="info-val font-bold" id="infoJoined">{account?.fromApi ? account.joined : '—'}</span>
          </div>
        </div>
      </div>
      {/* Right: Security Panel */}
      <div className="info-card">
        <div className="card-header">
          <h2>Security & Access</h2>
          <span className="security-score-pill" id="securityScore">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            {' '}Good
          </span>
        </div>
        <div className="info-list">
          <div className="info-row">
            <span className="info-key">Auth Provider</span>{' '}
            <span className="info-val font-bold" id="secAuthProvider">{google ? 'Google OAuth 2.0' : 'Local Password'}</span>
          </div>
          <div className="info-row">
            <span className="info-key">Password Status</span>{' '}
            <span className="info-val text-green font-bold" id="secPassStatus" style={google ? { color: '#60A5FA' } : undefined}>
              {google ? '● OAuth (no password)' : '● Active'}
            </span>
          </div>
          <div className="info-row">
            <span className="info-key">Session Token</span>{' '}
            <span className="info-val font-bold">JWT · RS256</span>
          </div>
          <div className="info-row">
            <span className="info-key">Data Sync</span>{' '}
            <span className="info-val text-green font-bold">⚡ MongoDB Atlas</span>
          </div>
          <div className="info-row">
            <span className="info-key">Routing Engine</span>{' '}
            <span className="info-val font-bold">Dijkstra v2.4</span>
          </div>
        </div>
        <div className="security-actions">
          <Link to="/forgot-password" className="btn-sec-action">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            {' '}Change Password
          </Link>{' '}
          <button type="button" className="btn-sec-action" id="btnCopyId" onClick={copyId}>
            {copied ? '✓ Copied!' : <><CopyIcon />{' '}Copy User ID</>}
          </button>
        </div>
      </div>
    </section>
  );
}
