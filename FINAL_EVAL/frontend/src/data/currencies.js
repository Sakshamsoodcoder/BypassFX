/** BypassFX — Currency master data (ported from CE-2 js/home.js) */

export const CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee',        iso: 'in', flag: '🇮🇳', symbol: '₹',    country: 'India' },
  { code: 'USD', name: 'US Dollar',           iso: 'us', flag: '🇺🇸', symbol: '$',    country: 'United States' },
  { code: 'EUR', name: 'Euro',                iso: 'eu', flag: '🇪🇺', symbol: '€',    country: 'European Union' },
  { code: 'GBP', name: 'British Pound',       iso: 'gb', flag: '🇬🇧', symbol: '£',    country: 'United Kingdom' },
  { code: 'JPY', name: 'Japanese Yen',        iso: 'jp', flag: '🇯🇵', symbol: '¥',    country: 'Japan' },
  { code: 'AUD', name: 'Australian Dollar',   iso: 'au', flag: '🇦🇺', symbol: 'A$',   country: 'Australia' },
  { code: 'CAD', name: 'Canadian Dollar',     iso: 'ca', flag: '🇨🇦', symbol: 'C$',   country: 'Canada' },
  { code: 'CHF', name: 'Swiss Franc',         iso: 'ch', flag: '🇨🇭', symbol: 'CHF',  country: 'Switzerland' },
  { code: 'CNY', name: 'Chinese Yuan',        iso: 'cn', flag: '🇨🇳', symbol: '¥',    country: 'China' },
  { code: 'SGD', name: 'Singapore Dollar',    iso: 'sg', flag: '🇸🇬', symbol: 'S$',   country: 'Singapore' },
  { code: 'HKD', name: 'Hong Kong Dollar',    iso: 'hk', flag: '🇭🇰', symbol: 'HK$',  country: 'Hong Kong' },
  { code: 'NZD', name: 'New Zealand Dollar',  iso: 'nz', flag: '🇳🇿', symbol: 'NZ$',  country: 'New Zealand' },
  { code: 'KRW', name: 'South Korean Won',    iso: 'kr', flag: '🇰🇷', symbol: '₩',    country: 'South Korea' },
  { code: 'AED', name: 'UAE Dirham',          iso: 'ae', flag: '🇦🇪', symbol: 'AED',  country: 'United Arab Emirates' },
  { code: 'SAR', name: 'Saudi Riyal',         iso: 'sa', flag: '🇸🇦', symbol: 'SAR',  country: 'Saudi Arabia' },
  { code: 'QAR', name: 'Qatari Riyal',        iso: 'qa', flag: '🇶🇦', symbol: 'QAR',  country: 'Qatar' },
  { code: 'THB', name: 'Thai Baht',           iso: 'th', flag: '🇹🇭', symbol: '฿',    country: 'Thailand' },
  { code: 'MYR', name: 'Malaysian Ringgit',   iso: 'my', flag: '🇲🇾', symbol: 'RM',   country: 'Malaysia' },
  { code: 'IDR', name: 'Indonesian Rupiah',   iso: 'id', flag: '🇮🇩', symbol: 'Rp',   country: 'Indonesia' },
  { code: 'PHP', name: 'Philippine Peso',     iso: 'ph', flag: '🇵🇭', symbol: '₱',    country: 'Philippines' },
  { code: 'ZAR', name: 'South African Rand',  iso: 'za', flag: '🇿🇦', symbol: 'R',    country: 'South Africa' },
  { code: 'RUB', name: 'Russian Ruble',       iso: 'ru', flag: '🇷🇺', symbol: '₽',    country: 'Russia' },
  { code: 'BRL', name: 'Brazilian Real',      iso: 'br', flag: '🇧🇷', symbol: 'R$',   country: 'Brazil' },
  { code: 'MXN', name: 'Mexican Peso',        iso: 'mx', flag: '🇲🇽', symbol: 'Mex$', country: 'Mexico' },
  { code: 'SEK', name: 'Swedish Krona',       iso: 'se', flag: '🇸🇪', symbol: 'kr',   country: 'Sweden' },
  { code: 'NOK', name: 'Norwegian Krone',     iso: 'no', flag: '🇳🇴', symbol: 'kr',   country: 'Norway' },
  { code: 'DKK', name: 'Danish Krone',        iso: 'dk', flag: '🇩🇰', symbol: 'kr',   country: 'Denmark' },
  { code: 'PLN', name: 'Polish Zloty',        iso: 'pl', flag: '🇵🇱', symbol: 'zł',   country: 'Poland' },
  { code: 'TRY', name: 'Turkish Lira',        iso: 'tr', flag: '🇹🇷', symbol: '₺',    country: 'Turkey' },
  { code: 'CZK', name: 'Czech Koruna',        iso: 'cz', flag: '🇨🇿', symbol: 'Kč',   country: 'Czech Republic' },
  { code: 'HUF', name: 'Hungarian Forint',    iso: 'hu', flag: '🇭🇺', symbol: 'Ft',   country: 'Hungary' },
  { code: 'ILS', name: 'Israeli New Shekel',  iso: 'il', flag: '🇮🇱', symbol: '₪',    country: 'Israel' },
  { code: 'BGN', name: 'Bulgarian Lev',       iso: 'bg', flag: '🇧🇬', symbol: 'лв',   country: 'Bulgaria' },
  { code: 'RON', name: 'Romanian Leu',        iso: 'ro', flag: '🇷🇴', symbol: 'lei',  country: 'Romania' },
  { code: 'CLP', name: 'Chilean Peso',        iso: 'cl', flag: '🇨🇱', symbol: 'CLP$', country: 'Chile' },
  { code: 'COP', name: 'Colombian Peso',      iso: 'co', flag: '🇨🇴', symbol: 'COL$', country: 'Colombia' }
];

// Hub currencies used for multi-hop arbitrage routing
export const HUB_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AED', 'AUD', 'CAD', 'CHF'];

// Transfer provider fee specifications (percentage commission + fixed transfer fee)
export const PROVIDERS = [
  { id: 'wise',    name: 'Wise (Optimal)', feePercent: 0.0045, feeFixedUSD: 0 },
  { id: 'revolut', name: 'Revolut FX',     feePercent: 0.0050, feeFixedUSD: 0 },
  { id: 'bank',    name: 'Bank Wire',       feePercent: 0.0180, feeFixedUSD: 15 },
  { id: 'paypal',  name: 'PayPal FX',       feePercent: 0.0380, feeFixedUSD: 0 }
];

// Robust baseline mid-market rates (relative to 1 USD) for offline resilience & bootstrap
export const USD_BASELINE_RATES = {
  USD: 1.0,    INR: 86.8520,  EUR: 0.9245,  GBP: 0.7915,
  JPY: 153.42, AUD: 1.5425,   CAD: 1.3850,  CHF: 0.8850,
  CNY: 7.2450, SGD: 1.3480,   NZD: 1.6950,  HKD: 7.7800,
  AED: 3.6725, SAR: 3.7505,   QAR: 3.6410,  THB: 34.6200,
  MYR: 4.4350, IDR: 16250.0,  PHP: 57.8500, ZAR: 18.2500,
  RUB: 91.5000, BRL: 5.6200,  MXN: 20.1500, SEK: 10.6500,
  NOK: 10.8500, DKK: 6.9000,  PLN: 3.9800,  TRY: 34.2500,
  KRW: 1395.0, CZK: 23.4500,  HUF: 368.50,  ILS: 3.7250,
  BGN: 1.8080, RON: 4.6020,   CLP: 945.0,   COP: 4120.0
};

export const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW', 'CLP', 'IDR', 'HUF']);

export function getCurrencyMeta(code) {
  return CURRENCIES.find((c) => c.code === code) || {
    code, name: code, iso: code.slice(0, 2).toLowerCase(),
    flag: '🌐', symbol: code, country: ''
  };
}
