import AuthTicker from './AuthTicker';

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Two-panel auth shell (CE-2 login / signup / forgot-password): brand story left, form right. */
export default function AuthLayout({ heading, lede, features, children }) {
  return (
    <main className="shell">
      {/* Left: brand story */}
      <section className="panel-brand">
        <div className="brand-mark">
          <img src="/assets/logo.svg" alt="" />{' '}
          <span>Bypass-FX</span>
        </div>
        <h1>{heading}</h1>
        <p className="lede">{lede}</p>
        <ul className="feature-list">
          {features.map((f) => (
            <li key={f}>
              <CheckIcon />{' '}{f}
            </li>
          ))}
        </ul>
        <AuthTicker />
      </section>
      {/* Right: auth form */}
      <section className="panel-form">{children}</section>
    </main>
  );
}
