import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/** A nav entry: `to` renders a router <Link>, `href` a plain in-page anchor. */
function NavItem({ item, className, onClick }) {
  const cls = [className, item.active ? (item.activeClass || 'active') : ''].filter(Boolean).join(' ') || undefined;
  return item.href
    ? <a href={item.href} className={cls} id={item.id} onClick={onClick}>{item.label}</a>
    : <Link to={item.to} className={cls} id={item.id} onClick={onClick}>{item.label}</Link>;
}

/** Default auth-aware right side used on the home and rates pages (CE-2 updateNavbarAuth). */
function AuthSlot({ session }) {
  if (session) {
    const firstName = session.name ? session.name.split(' ')[0] : 'Account';
    return (
      <Link to="/profile" className="user-badge-pill" title="View Account Profile">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        <span>{firstName}</span>
      </Link>
    );
  }
  return (
    <>
      <Link to="/login" className="btn-nav-login" id="navBtnLogin">Log in</Link>{' '}
      <Link to="/signup" className="btn-nav-signup" id="navBtnSignup">Sign up</Link>
    </>
  );
}

function MobileAuthSlot({ session }) {
  if (session) {
    const firstName = session.name ? session.name.split(' ')[0] : 'Account';
    return <Link to="/profile" className="btn-primary" style={{ textAlign: 'center' }}>{firstName}</Link>;
  }
  return (
    <>
      <Link to="/login" className="btn-secondary" style={{ textAlign: 'center' }}>Log in</Link>{' '}
      <Link to="/signup" className="btn-primary" style={{ textAlign: 'center' }}>Sign up</Link>
    </>
  );
}

/**
 * Shared header (home / rates / profile). Pages pass their own link sets;
 * `right` / `mobileAuth` override the default auth-aware slots.
 */
export default function Navbar({ links, mobileLinks = links, right, mobileAuth }) {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const drawerRef = useRef(null);
  const toggleRef = useRef(null);

  // Close the mobile drawer when clicking outside it
  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (!drawerRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [open]);

  return (
    <header className="navbar-wrapper">
      <div className="container navbar">
        <Link to="/" className="brand-link" id="navBrandLogo">
          <img src="/assets/logo.svg" alt="BypassFX Logo" />{' '}
          <span className="brand-name">BypassFX</span>
        </Link>
        <nav className="nav-center">
          {links.map((item, i) => (
            <Fragment key={item.label}>
              {i > 0 && ' '}
              <NavItem item={item} className="nav-link" />
            </Fragment>
          ))}
        </nav>
        <div className="nav-right" id="navRightContainer">
          {right !== undefined ? right : <AuthSlot session={session} />}
        </div>
        <button
          className="menu-toggle"
          id="menuToggleBtn"
          aria-label="Toggle Navigation Menu"
          ref={toggleRef}
          onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>
      {/* Mobile Drawer */}
      <div className={`mobile-nav${open ? ' open' : ''}`} id="mobileNavDrawer" ref={drawerRef}>
        {mobileLinks.map((item, i) => (
          <Fragment key={item.label}>
            {i > 0 && ' '}
            <NavItem item={item} onClick={() => setOpen(false)} />
          </Fragment>
        ))}
        <div className="mobile-nav-auth" id="mobileNavAuthContainer" onClick={() => setOpen(false)}>
          {mobileAuth !== undefined ? mobileAuth : <MobileAuthSlot session={session} />}
        </div>
      </div>
    </header>
  );
}
