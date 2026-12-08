import { useEffect, useRef, useState } from 'react';
import { user as userApi } from '../../services/api';
import { EMAIL_RE } from '../../utils/validation';

/** Edit Profile dialog (PATCH /api/user/me). Closes on ✕, Cancel, backdrop click or Escape. */
export default function EditProfileModal({ open, account, onClose, onSaved }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [banner, setBanner] = useState(null); // { msg, type }
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const closeTimer = useRef(null);

  // Prefill and reset each time the dialog opens
  useEffect(() => {
    if (!open) return;
    setName(account?.name || '');
    setEmail(account?.email || '');
    setBanner(null);
    nameRef.current?.focus();
    // only on open; later account edits should not reset typed values
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const submit = async (e) => {
    e.preventDefault();
    const newName = name.trim();
    const newEmail = email.trim().toLowerCase();
    if (!newName) { setBanner({ msg: 'Name cannot be empty.', type: 'error' }); return; }
    if (!newEmail || !EMAIL_RE.test(newEmail)) { setBanner({ msg: 'Enter a valid email.', type: 'error' }); return; }

    setSaving(true);
    try {
      const res = await userApi.updateProfile({ name: newName, email: newEmail });
      const updated = (res && res.user) || { name: newName, email: newEmail };
      onSaved(updated);
      setBanner({ msg: 'Profile updated!', type: 'success' });
      closeTimer.current = setTimeout(() => { onClose(); setSaving(false); }, 700);
    } catch (err) {
      setBanner({ msg: err.message || 'Failed to update.', type: 'error' });
      setSaving(false);
    }
  };

  return (
    <div
      className={`edit-profile-modal-backdrop${open ? ' open' : ''}`}
      id="editProfileModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editModalTitle"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="edit-profile-modal-card">
        <div className="edit-modal-head">
          <div>
            <h2 id="editModalTitle">Edit Profile</h2>
            <p>Update your personal account details</p>
          </div>
          <button type="button" className="edit-modal-close-btn" id="btnCloseEditModal" aria-label="Close dialog" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div id="editModalBanner" className={banner ? `edit-modal-banner show ${banner.type}` : 'edit-modal-banner'}>
          {banner ? banner.msg : ''}
        </div>
        <form id="editProfileForm" onSubmit={submit}>
          <div className="edit-form-group">
            <label htmlFor="editNameInput">Full Name</label>{' '}
            <input
              type="text"
              id="editNameInput"
              className="edit-form-input"
              placeholder="e.g. Kartik Verma"
              required
              maxLength="80"
              ref={nameRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="edit-form-group">
            <label htmlFor="editEmailInput">Email Address</label>{' '}
            <input
              type="email"
              id="editEmailInput"
              className="edit-form-input"
              placeholder="name@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="edit-modal-actions">
            <button type="button" className="btn-modal-cancel" id="btnCancelEditModal" onClick={onClose}>Cancel</button>{' '}
            <button type="submit" className="btn-modal-save" id="btnSaveProfile" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
