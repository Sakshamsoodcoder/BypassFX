/**
 * Live Rates page data layer — ported from CE-2 js/charts.js (sections 1, 4, 7, 10).
 * Pure helpers + Frankfurter fetches; the page component owns all state.
 */

export const FRANKFURTER_BASE = (import.meta.env.VITE_RATES_API_BASE || 'https://api.frankfurter.dev/v1').replace(/\/+$/, '');
export const LIVE_TICK_INTERVAL_MS = 2500; // 2.5s live micro-ticks
export const LIVE_POLL_INTERVAL_MS = 20000; // 20s background API sync

const ZERO_DECIMALS = new Set(['JPY', 'KRW', 'IDR', 'CLP', 'COP', 'HUF']);

// Baseline mid-market rates per 1 USD used by the rates page (differs slightly from the home converter's table in CE-2)
export const USD_BASE_RATES = {
  USD: 1.0, INR: 86.8520, EUR: 0.9245, GBP: 0.7915, JPY: 153.42, CAD: 1.3850,
  AUD: 1.5425, CHF: 0.8850, SGD: 1.3480, AED: 3.6725, CNY: 7.2450, NZD: 1.6950,
  HKD: 7.7800, KRW: 1385.50, SAR: 3.7510, QAR: 3.6410, THB: 35.8500, MYR: 4.4250,
  IDR: 15850.0, PHP: 57.2500, ZAR: 18.2500, RUB: 91.5000, BRL: 5.6500, MXN: 18.9500,
  SEK: 10.4500, NOK: 10.7500, DKK: 6.8900, PLN: 3.9650, TRY: 34.2500, CZK: 23.2500,
  HUF: 368.50, ILS: 3.7250, BGN: 1.8080, RON: 4.6050, CLP: 945.00, COP: 4125.00
};

export const CORRIDORS = [
  { base: 'USD', target: 'INR', category: 'apac', bestRoute: 'Wise (0.45%)', sparklineType: 'up' },
  { base: 'EUR', target: 'USD', category: 'majors', bestRoute: 'Wise (0.40%)', sparklineType: 'down' },
  { base: 'GBP', target: 'INR', category: 'apac', bestRoute: 'Wise (0.45%)', sparklineType: 'up' },
  { base: 'USD', target: 'JPY', category: 'apac', bestRoute: 'Wise (0.50%)', sparklineType: 'down' },
  { base: 'EUR', target: 'GBP', category: 'majors', bestRoute: 'Revolut (0.40%)', sparklineType: 'up' },
  { base: 'AUD', target: 'USD', category: 'apac', bestRoute: 'Wise (0.45%)', sparklineType: 'down' },
  { base: 'USD', target: 'CAD', category: 'americas', bestRoute: 'Wise (0.45%)', sparklineType: 'up' },
  { base: 'USD', target: 'AED', category: 'majors', bestRoute: 'Bank Bypass (0.50%)', sparklineType: 'up' },
  { base: 'USD', target: 'CHF', category: 'majors', bestRoute: 'Wise (0.40%)', sparklineType: 'down' },
  { base: 'EUR', target: 'JPY', category: 'apac', bestRoute: 'Wise (0.50%)', sparklineType: 'up' },
  { base: 'USD', target: 'SGD', category: 'apac', bestRoute: 'Wise (0.40%)', sparklineType: 'up' },
  { base: 'NZD', target: 'USD', category: 'apac', bestRoute: 'Wise (0.45%)', sparklineType: 'down' }
];

export function getDecimals(cur) {
  return ZERO_DECIMALS.has(cur) ? 2 : 4;
}

export function formatRate(n, cur, precision = null) {
  if (n == null || isNaN(n)) return '—';
  const dec = precision != null ? precision : getDecimals(cur);
  return Number(n).toFixed(dec);
}

export function formatTimestamp(date, tf) {
  if (tf === '1H') return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  if (tf === '24H') return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (tf === '7D' || tf === '1M') return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
}

/** Cross rate from cached live corridor quotes, else the USD baseline table. */
export function calculateCrossRate(liveRates, from, to) {
  if (!from || !to || from === to) return 1.0;
  if (liveRates[`${from}_${to}`]) return liveRates[`${from}_${to}`];
  const fromUSD = USD_BASE_RATES[from] || 1.0;
  const toUSD = USD_BASE_RATES[to] || 1.0;
  return toUSD / fromUSD;
}

export async function fetchLiveExchangeRate(liveRates, base, target) {
  if (base === target) return 1.0;
  try {
    const res = await fetch(`${FRANKFURTER_BASE}/latest?from=${base}&to=${target}`);
    if (res.ok) {
      const data = await res.json();
      const rate = data.rates?.[target];
      if (rate != null && !isNaN(rate) && Number(rate) > 0) {
        liveRates[`${base}_${target}`] = Number(rate);
        return Number(rate);
      }
    }
  } catch {
    console.warn(`Live rate fetch failed for ${base}/${target}, using baseline.`);
  }
  return calculateCrossRate(liveRates, base, target) || 1.0;
}

export function generateIntradaySeries(baseRate, count, tf) {
  const labels = [];
  const midRates = [];
  const wiseRates = [];
  const bankRates = [];

  const now = new Date();
  const rate = Number(baseRate) > 0 ? Number(baseRate) : 1.0;
  let current = rate;
  const volatility = 0.0006;

  for (let i = count - 1; i >= 0; i--) {
    const pointTime = new Date(now.getTime());
    if (tf === '1H') pointTime.setMinutes(now.getMinutes() - i);
    else if (tf === '24H') pointTime.setHours(now.getHours() - i);
    else if (tf === '7D' || tf === '1M' || tf === '1Y') pointTime.setDate(now.getDate() - i);

    const shock = (Math.random() - 0.495) * (current * volatility);
    current = Math.max(current * 0.85, current + shock);

    labels.push(formatTimestamp(pointTime, tf));
    midRates.push(Number(current.toFixed(6)));
    wiseRates.push(Number((current * 0.9955).toFixed(6)));
    bankRates.push(Number((current * 0.9700).toFixed(6)));
  }

  return { labels, midRates, wiseRates, bankRates };
}

export async function loadHistoricalData(liveRates, base, target, tf) {
  // 1H / 24H: anchor a simulated intraday series on the live rate
  if (tf === '1H' || tf === '24H') {
    const liveRate = await fetchLiveExchangeRate(liveRates, base, target);
    return generateIntradaySeries(liveRate, tf === '1H' ? 60 : 24, tf);
  }

  // 7D / 1M / 1Y: real daily timeseries from Frankfurter
  const days = { '7D': 7, '1M': 30, '1Y': 365 }[tf] || 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startStr = startDate.toISOString().slice(0, 10);
  const endStr = new Date().toISOString().slice(0, 10);

  try {
    const res = await fetch(`${FRANKFURTER_BASE}/${startStr}..${endStr}?from=${base}&to=${target}`);
    if (!res.ok) throw new Error(`Frankfurter HTTP ${res.status}`);
    const data = await res.json();

    const dates = Object.keys(data.rates || {}).sort();
    if (dates.length < 2) throw new Error('Insufficient historical points');

    const labels = [];
    const midRates = [];
    const wiseRates = [];
    const bankRates = [];
    dates.forEach((d) => {
      const val = data.rates[d][target];
      if (val != null && !isNaN(val)) {
        labels.push(formatTimestamp(new Date(d + 'T00:00:00'), tf));
        midRates.push(Number(val));
        wiseRates.push(Number((val * 0.9955).toFixed(6)));
        bankRates.push(Number((val * 0.9700).toFixed(6)));
      }
    });

    if (midRates.length === 0) throw new Error('Empty historical rates array');
    return { labels, midRates, wiseRates, bankRates };
  } catch (err) {
    console.warn(`Falling back to simulated historical series for ${base}/${target} (${tf}):`, err);
    const fallbackRate = await fetchLiveExchangeRate(liveRates, base, target);
    const count = tf === '7D' ? 7 : tf === '1M' ? 30 : 52;
    return generateIntradaySeries(fallbackRate, count, tf);
  }
}

/** Latest quote for the active pair (20s background poll); null on failure. */
export async function pollLatestRate(base, target) {
  try {
    const res = await fetch(`${FRANKFURTER_BASE}/latest?from=${base}&to=${target}`);
    if (res.ok) {
      const data = await res.json();
      return data.rates?.[target] ?? null;
    }
  } catch {
    // Graceful degradation - keep simulated stream running
  }
  return null;
}

/** Fills liveRates with Frankfurter quotes for every corridor base. */
export async function fetchAllCorridorLiveRates(liveRates) {
  const bases = Array.from(new Set(CORRIDORS.map((c) => c.base)));
  await Promise.all(bases.map(async (base) => {
    try {
      const res = await fetch(`${FRANKFURTER_BASE}/latest?from=${base}`);
      if (res.ok) {
        const data = await res.json();
        const rates = data.rates || {};
        CORRIDORS.filter((c) => c.base === base).forEach((c) => {
          if (rates[c.target] != null) liveRates[`${c.base}_${c.target}`] = rates[c.target];
        });
      }
    } catch {
      // keep baseline
    }
  }));
}

/** One corridor matrix row; the random 24H change is fixed at build time like CE-2's innerHTML render. */
export function buildCorridorRow(liveRates, item) {
  const rate = calculateCrossRate(liveRates, item.base, item.target);
  const isUp = item.sparklineType === 'up';
  const changeVal = (isUp ? 1 : -1) * (0.05 + Math.random() * 0.45);
  return {
    ...item,
    rate,
    changeVal,
    sparkPoints: [
      rate * (1 - 0.008),
      rate * (1 - 0.004),
      rate * (1 + 0.002),
      rate * (1 - 0.001),
      rate * (1 + (isUp ? 0.005 : -0.005)),
      rate * (1 + (isUp ? 0.009 : -0.009)),
      rate
    ],
    lowRange: formatRate(rate * 0.992, item.target),
    highRange: formatRate(rate * 1.008, item.target),
    fillPct: isUp ? 68 : 34
  };
}
