import { Link } from 'react-router-dom';

function FooterLink({ item }) {
  return item.href ? <a href={item.href}>{item.label}</a> : <Link to={item.to}>{item.label}</Link>;
}

const TRUST_LINKS = [
  { label: 'Mid-Market Guarantee', to: '/rates' },
  { label: 'Fee Structure', to: '/#featuresSection' },
  { label: 'Privacy Policy', to: '/signup' },
  { label: 'Terms of Service', to: '/signup' }
];

/** Shared footer; each page lists its Product / Account links. */
export default function Footer({ productLinks, accountLinks }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand-link">
              <img src="/assets/logo.svg" alt="BypassFX Logo" />{' '}
              <span className="brand-name">BypassFX</span>
            </Link>
            <p className="footer-desc">
              BypassFX is an intelligent currency arbitrage and multi-hop route calculator engineered to minimize conversion fees and eliminate hidden bank markups.
            </p>
          </div>
          <div className="footer-col">
            <h4>Product</h4>
            <ul>
              {productLinks.map((item, i) => <li key={i}><FooterLink item={item} /></li>)}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              {accountLinks.map((item, i) => <li key={i}><FooterLink item={item} /></li>)}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Trust & Safety</h4>
            <ul>
              {TRUST_LINKS.map((item) => (
                <li key={item.label}><Link to={item.to}>{item.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div>&copy; 2026 BypassFX Technologies. All rights reserved.</div>
          <div>Optimal multi-hop currency routing & liquidity intelligence powered by BypassFX Engine.</div>
        </div>
      </div>
    </footer>
  );
}
