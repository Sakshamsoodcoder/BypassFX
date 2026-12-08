import { ZERO_DECIMAL_CURRENCIES } from '../data/currencies';

export function formatCurrencyAmount(amount, currencyCode) {
  if (amount == null || isNaN(amount)) return '0.00';
  const isZeroDec = ZERO_DECIMAL_CURRENCIES.has(currencyCode);
  return Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: isZeroDec ? 0 : 2,
    maximumFractionDigits: isZeroDec ? 0 : 2
  });
}
