/**
 * Profile page helpers, ported from CE-2 profile.html's inline script.
 */
import { getCurrencyMeta } from '../data/currencies';

// Baseline USD rates used to seed the profile ticker before the live fetch
export const PROFILE_BASE_RATES = {
  USD: 1, INR: 86.85, EUR: 0.9245, GBP: 0.7915, JPY: 153.42, AUD: 1.5425,
  CAD: 1.385, CHF: 0.885, CNY: 7.245, SGD: 1.348, NZD: 1.695, HKD: 7.78,
  AED: 3.6725, SAR: 3.7505, THB: 34.62, MYR: 4.435, KRW: 1395, BRL: 5.62,
  TRY: 34.25, ZAR: 18.25, SEK: 10.65, NOK: 10.85, PLN: 3.98, DKK: 6.9,
  IDR: 16250, PHP: 57.85
};

// Only these currencies carry a name/flag in the "Top Currencies" bars (others show the code + 🌐)
export const PROFILE_CURRENCY_META = {
  USD: { name: 'US Dollar', flag: '🇺🇸', symbol: '$' },
  EUR: { name: 'Euro', flag: '🇪🇺', symbol: '€' },
  GBP: { name: 'British Pound', flag: '🇬🇧', symbol: '£' },
  INR: { name: 'Indian Rupee', flag: '🇮🇳', symbol: '₹' },
  JPY: { name: 'Japanese Yen', flag: '🇯🇵', symbol: '¥' },
  AUD: { name: 'Australian Dollar', flag: '🇦🇺', symbol: 'A$' },
  CAD: { name: 'Canadian Dollar', flag: '🇨🇦', symbol: 'C$' },
  CHF: { name: 'Swiss Franc', flag: '🇨🇭', symbol: 'CHF' },
  CNY: { name: 'Chinese Yuan', flag: '🇨🇳', symbol: '¥' },
  SGD: { name: 'Singapore Dollar', flag: '🇸🇬', symbol: 'S$' },
  AED: { name: 'UAE Dirham', flag: '🇦🇪', symbol: 'د.إ' },
  SAR: { name: 'Saudi Riyal', flag: '🇸🇦', symbol: '﷼' }
};

export const ISO_MAP = {
  USD: 'us', EUR: 'eu', GBP: 'gb', INR: 'in', JPY: 'jp', AUD: 'au', CAD: 'ca', CHF: 'ch',
  CNY: 'cn', SGD: 'sg', NZD: 'nz', HKD: 'hk', AED: 'ae', SAR: 'sa', QAR: 'qa', THB: 'th',
  MYR: 'my', IDR: 'id', PHP: 'ph', ZAR: 'za', RUB: 'ru', BRL: 'br', MXN: 'mx', SEK: 'se',
  NOK: 'no', DKK: 'dk', PLN: 'pl', TRY: 'tr', KRW: 'kr', CZK: 'cz', HUF: 'hu', ILS: 'il',
  BGN: 'bg', RON: 'ro', CLP: 'cl', COP: 'co'
};

export function initialsOf(name, upper = true) {
  const trimmed = (name || '').trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/);
  const raw = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0][0];
  return upper ? raw.toUpperCase() : raw;
}

export function computeStreak(history) {
  if (!history.length) return 0;
  const days = new Set(history.map((i) => new Date(i.createdAt || i.date).toDateString()));
  let streak = 0;
  const d = new Date();
  while (days.has(d.toDateString())) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function fmtAmt(num, cur) {
  if (num == null || isNaN(num)) return '0.00';
  const z = ['JPY', 'KRW', 'CLP', 'IDR', 'HUF'].includes(cur);
  return Number(num).toLocaleString('en-US', { minimumFractionDigits: z ? 0 : 2, maximumFractionDigits: z ? 0 : 2 });
}

export function topCorridor(history) {
  const counts = {};
  history.forEach((i) => {
    const k = `${i.from} → ${i.to}`;
    counts[k] = (counts[k] || 0) + 1;
  });
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || '—';
}

export function totalSavedLabel(history) {
  const savedItems = history.filter((i) => (i.savings || 0) > 0);
  const total = savedItems.reduce((sum, i) => sum + (i.savings || 0), 0);
  if (total <= 0) return '₹0';
  const targetCodes = new Set(savedItems.map((i) => i.to).filter(Boolean));
  const symbol = targetCodes.size === 1 ? getCurrencyMeta([...targetCodes][0]).symbol : '₹';
  return `+${symbol}${total.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export const ACHIEVEMENTS = [
  { id: 'first', icon: '🚀', title: 'First Flight', desc: 'Complete your first conversion', check: (h) => h.length >= 1 },
  { id: 'five', icon: '✋', title: 'High Five', desc: 'Complete 5 conversions', check: (h) => h.length >= 5 },
  { id: 'tenx', icon: '🔟', title: 'Power Trader', desc: 'Complete 10 conversions', check: (h) => h.length >= 10 },
  { id: 'saver', icon: '💰', title: 'Smart Saver', desc: 'Save money on any conversion', check: (h) => h.some((i) => (i.savings || 0) > 0) },
  {
    id: 'multi',
    icon: '🔀',
    title: 'Route Master',
    desc: 'Use a multi-hop route (3+ currencies)',
    check: (h) => h.some((i) => (Array.isArray(i.hops) && i.hops.length >= 3) || (i.route || '').split(/\s*(?:→|➔|->)\s*/).filter(Boolean).length >= 3)
  },
  { id: 'global', icon: '🌍', title: 'Globe Trotter', desc: 'Convert between 5+ different currencies', check: (h) => new Set([...h.map((i) => i.from), ...h.map((i) => i.to)]).size >= 5 },
  { id: 'streak', icon: '🔥', title: 'Week Streak', desc: 'Convert on 7 consecutive days', check: (h) => computeStreak(h) >= 7 }
];

/** 10 weeks x 7 days of activity levels (0-3). */
export function buildHeatmap(history) {
  const counts = {};
  history.forEach((i) => {
    const key = new Date(i.createdAt || i.date).toDateString();
    counts[key] = (counts[key] || 0) + 1;
  });
  const WEEKS = 10;
  const DAYS = 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - (WEEKS * DAYS));

  const weeks = [];
  for (let week = 0; week < WEEKS; week++) {
    const cells = [];
    for (let day = 0; day < DAYS; day++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + week * DAYS + day);
      const key = d.toDateString();
      const count = counts[key] || 0;
      const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : 3;
      cells.push({ key, count, level });
    }
    weeks.push(cells);
  }
  return weeks;
}

/** Top 6 currencies by appearances (as source or target). */
export function buildCurrencyBars(history) {
  const counts = {};
  history.forEach((i) => {
    counts[i.from] = (counts[i.from] || 0) + 1;
    counts[i.to] = (counts[i.to] || 0) + 1;
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!sorted.length) return [];
  const max = sorted[0][1];
  return sorted.map(([code, count]) => ({
    code,
    count,
    pct: Math.round((count / max) * 100),
    meta: PROFILE_CURRENCY_META[code] || { name: code, flag: '🌐' }
  }));
}

/** Ticker values derived from USD-based rates (same expressions as CE-2 updateTicker). */
export function tickerValues(rates) {
  const B = PROFILE_BASE_RATES;
  return {
    't-usdinr': rates.INR ? rates.INR.toFixed(2) : B.INR.toFixed(2),
    't-eurusd': rates.EUR ? (1 / rates.EUR).toFixed(4) : (1 / B.EUR).toFixed(4),
    't-gbpusd': rates.GBP ? (1 / rates.GBP).toFixed(4) : (1 / B.GBP).toFixed(4),
    't-usdjpy': (rates.JPY || B.JPY).toFixed(2),
    't-audusd': rates.AUD ? (1 / rates.AUD).toFixed(4) : (1 / B.AUD).toFixed(4),
    't-usdchf': (rates.CHF || B.CHF).toFixed(4),
    't-usdcad': (rates.CAD || B.CAD).toFixed(4),
    't-usdsgd': (rates.SGD || B.SGD).toFixed(4)
  };
}

/** Builds the CSV / JSON statement and triggers a download. */
export function exportStatement(format, account, history) {
  const payload = {
    account: { name: account.name, email: account.email, id: account.id },
    exportedAt: new Date().toISOString(),
    totalConversions: history.length,
    conversions: history
  };
  let dataStr;
  let filename = `BypassFX_Statement_${new Date().toISOString().slice(0, 10)}`;
  if (format === 'json') {
    dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    filename += '.json';
  } else {
    let csv = 'Date,From,Amount,To,Received,Savings,Route,Provider\n';
    history.forEach((r) => {
      csv += `"${r.createdAt || r.date}","${r.from}",${r.fromAmount},"${r.to}",${r.toAmount},${r.savings || 0},"${r.route || ''}","${r.provider || ''}"\n`;
    });
    dataStr = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    filename += '.csv';
  }
  const a = document.createElement('a');
  a.setAttribute('href', dataStr);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
}
