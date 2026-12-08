import { useState } from 'react';
import { CURRENCIES } from '../../data/currencies';
import Flag from '../common/Flag';

/** Supported currencies showcase with search (CE-2 home.js initCurrenciesGrid). */
export default function CurrenciesGrid({ onPick }) {
  const [term, setTerm] = useState('');
  const q = term.toLowerCase().trim();

  return (
    <section className="currencies-section" id="currenciesSection">
      <div className="container">
        <div className="section-head">
          <span className="section-tag">Global Liquidity</span>
          <h2>BypassFX Works Across Major Currencies</h2>
          <p>Click any currency below to calculate arbitrage routes directly in the converter.</p>
        </div>
        <div className="currencies-search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>{' '}
          <input type="text" id="currencySearchInput" placeholder="Search currency (e.g. INR, USD, EUR, Yen)…" aria-label="Search supported currencies"
            value={term} onChange={(e) => setTerm(e.target.value)} />
        </div>
        <div className="currencies-grid-wrapper" id="currenciesGrid">
          {CURRENCIES.map((curr) => {
            const visible = !q || curr.code.toLowerCase().includes(q) || `${curr.code}${curr.name}`.toLowerCase().includes(q);
            return (
              <div key={curr.code} className="currency-grid-tile" data-code={curr.code}
                style={q ? { display: visible ? 'flex' : 'none' } : undefined}
                onClick={() => onPick(curr.code)}>
                <span className="flag"><Flag meta={curr} size="large" /></span>
                <div className="info">
                  <span className="code">{curr.code}</span>
                  <span className="name">{curr.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
