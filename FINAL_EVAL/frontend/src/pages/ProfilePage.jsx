import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import homeCss from '../styles/home.css?inline';
import profileCss from '../styles/profile.css?inline';
import usePageStyles from '../hooks/usePageStyles';
import useProfile from '../hooks/useProfile';
import { auth } from '../services/api';
import { exportStatement } from '../utils/profileStats';
import GlassFilterDefs from '../components/layout/GlassFilterDefs';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import BackToTop from '../components/layout/BackToTop';
import ProfileHero from '../components/profile/ProfileHero';
import StatsRow from '../components/profile/StatsRow';
import AccountPanels from '../components/profile/AccountPanels';
import { AchievementsCard, AnalyticsRow } from '../components/profile/InsightsSections';
import ProfileHistory from '../components/profile/ProfileHistory';
import EditProfileModal from '../components/profile/EditProfileModal';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/rates', label: 'Live Rates' },
  { to: '/#currenciesSection', label: 'Currencies' },
  { to: '/profile', label: 'Profile', active: true, activeClass: 'profile-active' }
];
const MOBILE_LINKS = NAV_LINKS.map(({ active, activeClass, ...rest }) => rest);

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

export default function ProfilePage() {
  usePageStyles([homeCss, profileCss], { bodyClass: 'profile-page', title: 'My Profile · Bypass-FX' });
  const p = useProfile();
  const [editOpen, setEditOpen] = useState(false);
  const closeEdit = useCallback(() => setEditOpen(false), []);

  const exportData = (format) => {
    const a = p.account || {};
    exportStatement(format, { name: a.name, email: a.email, id: a.id }, p.items);
  };

  // Navbar greeting appears once the profile has loaded (CE-2 replaces the empty right slot)
  const navRight = p.navName ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>👋 {p.navName.split(' ')[0]}</span>
      <Link to="/" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.84rem' }}>Converter</Link>
    </div>
  ) : null;

  return (
    <>
      <GlassFilterDefs />
      <Navbar links={NAV_LINKS} mobileLinks={MOBILE_LINKS} right={navRight} mobileAuth={null} />
      <main className="profile-container">
        <ProfileHero account={p.account} ticker={p.ticker} onEdit={() => setEditOpen(true)} />
        <StatsRow items={p.items} loadedHistory={p.loadedHistory} loaded={p.historyLoaded} />
        <AccountPanels account={p.account} />
        <AchievementsCard items={p.items} loaded={p.historyLoaded} />
        <AnalyticsRow items={p.items} loaded={p.historyLoaded} />
        <ProfileHistory items={p.items} loaded={p.historyLoaded} onClear={p.clearAll} />
        {/* Export & settings strip */}
        <section className="export-strip">
          <div className="export-strip-left">
            <span className="export-label">Export your data:</span>{' '}
            <button type="button" className="btn-export" id="btnExportCsv" onClick={() => exportData('csv')}>
              <DownloadIcon />
              {' '}CSV Statement
            </button>{' '}
            <button type="button" className="btn-export" id="btnExportJson" onClick={() => exportData('json')}>
              <DownloadIcon />
              {' '}JSON Export
            </button>
          </div>
          <div className="export-strip-right">
            <Link to="/rates" className="btn-solid-green">Explore Live Rates</Link>{' '}
            <button className="Btn" id="btnLogoutProfile" type="button" aria-label="Log Out" onClick={() => auth.logout()}>
              <div className="sign">
                <svg viewBox="0 0 512 512">
                  <path d="M377.9 105.9L500.7 228.7c7.2 7.2 11.3 17.1 11.3 27.3s-4.1 20.1-11.3 27.3L377.9 406.1c-6.4 6.4-15 9.9-24 9.9c-18.7 0-33.9-15.2-33.9-33.9l0-62.1-128 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l128 0 0-62.1c0-18.7 15.2-33.9 33.9-33.9c9 0 17.6 3.6 24 9.9zM160 96L96 96c-17.7 0-32 14.3-32 32l0 256c0 17.7 14.3 32 32 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c-53 0-96-43-96-96L0 128C0 75 43 32 96 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32z" />
                </svg>
              </div>
              <div className="text">Logout</div>
            </button>
          </div>
        </section>
      </main>
      <Footer
        productLinks={[
          { to: '/rates', label: 'Live Rates' },
          { to: '/#featuresSection', label: 'Fee Optimization' },
          { to: '/#currenciesSection', label: 'Supported Currencies' }
        ]}
        accountLinks={[
          { to: '/profile', label: 'Profile' },
          { to: '/login', label: 'Log In' },
          { to: '/signup', label: 'Create Account' }
        ]}
      />
      <EditProfileModal open={editOpen} account={p.account} onClose={closeEdit} onSaved={p.updateAccount} />
      <BackToTop />
    </>
  );
}
