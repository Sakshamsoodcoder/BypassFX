/**
 * BypassFX — Exchange Rate Service (Frankfurter API + localStorage cache)
 * Ported unchanged from CE-2 js/home.js.
 */
import { USD_BASELINE_RATES } from '../data/currencies';
import { FRANKFURTER_BASE } from './marketData';

const RATES_CACHE_KEY = 'bypassfx_rates_cache';

export async function fetchExchangeRates(baseCurrency) {
  const cacheKey = `${RATES_CACHE_KEY}_${baseCurrency}`;
  const cached = localStorage.getItem(cacheKey);

  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < 15 * 60 * 1000 && parsed.rates) {
        return parsed.rates;
      }
    } catch (e) { /* Ignore parse errors and proceed to live fetch */ }
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${FRANKFURTER_BASE}/latest?from=${baseCurrency}`, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const liveRates = { ...data.rates, [baseCurrency]: 1.0 };

      // Augment with baseline cross-rates for currencies not directly indexed by Frankfurter
      for (const [code, rateToUSD] of Object.entries(USD_BASELINE_RATES)) {
        if (!liveRates[code]) {
          const baseToUSD = liveRates['USD'] || (USD_BASELINE_RATES[baseCurrency] ? 1 / USD_BASELINE_RATES[baseCurrency] : 1.0);
          liveRates[code] = baseToUSD * rateToUSD;
        }
      }

      try {
        localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), rates: liveRates }));
      } catch (err) {}
      return liveRates;
    }
  } catch (err) { /* Gracefully handle network timeouts / offline mode */ }

  // Fallback: use stale cache if available
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed.rates) return parsed.rates;
    } catch (e) {}
  }

  // Final fallback: calculate synthetic cross-rates from baseline
  const baseRateToUSD = USD_BASELINE_RATES[baseCurrency] || 1.0;
  const fallbackRates = {};
  for (const [code, rateInUSD] of Object.entries(USD_BASELINE_RATES)) {
    fallbackRates[code] = rateInUSD / baseRateToUSD;
  }
  fallbackRates[baseCurrency] = 1.0;
  return fallbackRates;
}

export function getPairRate(fromCur, toCur, ratesMap) {
  if (fromCur === toCur) return 1.0;
  if (ratesMap && ratesMap[toCur]) return ratesMap[toCur];
  const fromToUSD = USD_BASELINE_RATES[fromCur] || 1.0;
  const toToUSD   = USD_BASELINE_RATES[toCur]   || 1.0;
  return toToUSD / fromToUSD;
}
