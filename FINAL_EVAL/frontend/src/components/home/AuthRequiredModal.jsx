import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/** "Please login to use BYPASSFX" gate shown when a guest submits the converter. */
export default function AuthRequiredModal({ open, onClose }) {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted && !open) return null;

  return (
    <div id="bypassAuthModal" className={`bypass-modal-backdrop${open ? ' active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bypass-modal-card" role="dialog" aria-labelledby="authModalTitle" aria-modal="true">
        <div className="bypass-modal-icon lock">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <span className="bypass-modal-badge">Access Required</span>
        <h3 id="authModalTitle">Please login to use BYPASSFX</h3>
        <p>Log in or create a free account to access the converter and explore multi-hop currency routing.</p>
        <div className="bypass-modal-actions">
          <Link to="/login" className="btn-primary modal-btn">Log In</Link>
          <Link to="/signup" className="btn-secondary modal-btn">Create Account</Link>
        </div>
        <button type="button" className="bypass-modal-close" id="btnCloseAuthModal" aria-label="Close modal" onClick={onClose}>✕</button>
      </div>
    </div>
  );
}
