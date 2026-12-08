import { useEffect, useState } from 'react';
import { fetchExchangeRates } from '../../services/rates';
import { USD_BASELINE_RATES } from '../../data/currencies';

const TICKER_PAIRS = [
  { base: 'USD', quote: 'INR', label: 'USD/INR' },
  { base: 'EUR', quote: 'USD', label: 'EUR/USD' },
  { base: 'GBP', quote: 'INR', label: 'GBP/INR' },
  { base: 'USD', quote: 'JPY', label: 'USD/JPY' },
  { base: 'EUR', quote: 'GBP', label: 'EUR/GBP' },
  { base: 'AUD', quote: 'USD', label: 'AUD/USD' },
  { base: 'USD', quote: 'AED', label: 'USD/AED' },
  { base: 'USD', quote: 'CAD', label: 'USD/CAD' }
];

// Placeholder values shown until live rates load (CE-2 static markup)
const INITIAL_ITEMS = [
  ['USD/INR', '86.8500'], ['EUR/USD', '1.0811'], ['GBP/INR', '109.6591'], ['USD/JPY', '153.40'],
  ['EUR/GBP', '0.8562'], ['AUD/USD', '0.6485'], ['USD/AED', '3.6720'], ['USD/CAD', '1.3850']
].map(([label, rate], idx) => ({ label, rate, isUp: idx % 2 === 0 }));

/** Infinite FX marquee on the home page (CE-2 home.js initTicker, Frankfurter API). */
export default function LiveTicker() {
  const [items, setItems] = useState(INITIAL_ITEMS);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [usd, eur, gbp, aud] = await Promise.all(['USD', 'EUR', 'GBP', 'AUD'].map(fetchExchangeRates));
        const ratesByBase = { USD: usd, EUR: eur, GBP: gbp, AUD: aud };
        const live = TICKER_PAIRS.map((pair, idx) => {
          const r = ratesByBase[pair.base] ? ratesByBase[pair.base][pair.quote] : USD_BASELINE_RATES[pair.quote];
          return {
            label: pair.label,
            rate: r != null ? Number(r).toFixed(pair.quote === 'JPY' ? 2 : 4) : '--',
            isUp: idx % 2 === 0
          };
        });
        if (!cancelled) setItems([...live, ...live]); // doubled for a seamless marquee loop
      } catch (e) {
        console.error('Ticker populate failed:', e);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="ticker-section" aria-label="Live Mid-Market Foreign Exchange Trends">
      <div className="container ticker-wrapper">
        <div className="ticker-track-home" id="tickerTrackHome">
          {items.map((t, i) => (
            <span key={i} className={`tick-item ${t.isUp ? 'up' : 'down'}`}>
              <b>{t.label}</b>{' '}
              <span className="rate">{t.rate}</span>{' '}
              <span>{t.isUp ? '▲' : '▼'}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
