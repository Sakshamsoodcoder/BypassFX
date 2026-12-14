/**
 * BypassFX — Graph Arbitrage Engine & Multi-Hop Pathfinding
 */
import { HUB_CURRENCIES, PROVIDERS, USD_BASELINE_RATES } from '../data/currencies';
import { fetchExchangeRates, getPairRate } from './rates';

export async function findBestArbitrageRoute(fromCur, toCur, amount, maxHops = 3) {
  const fromRates = await fetchExchangeRates(fromCur);
  const hubRatesMap = { [fromCur]: fromRates };
  const relevantHubs = HUB_CURRENCIES.filter(h => h !== fromCur && h !== toCur);

  // Direct routes across all providers
  const directRoutes = PROVIDERS.map(provider => {
    const rate = getPairRate(fromCur, toCur, fromRates);
    const feePercentAmount = amount * provider.feePercent;
    const fixedFeeSource   = provider.feeFixedUSD / (USD_BASELINE_RATES[fromCur] || 1.0);
    const totalFeeSource   = feePercentAmount + fixedFeeSource;
    const netAmountSource  = Math.max(0, amount - totalFeeSource);
    const finalAmount      = netAmountSource * rate;

    return {
      hops: [fromCur, toCur],
      legs: [{ from: fromCur, to: toCur, rate, provider: provider.name, feePercent: provider.feePercent, feeFixed: fixedFeeSource, feeSourceAmount: totalFeeSource, inputAmount: amount, outputAmount: finalAmount }],
      finalAmount, totalFeeSource, isDirect: true, providerSummary: provider.name
    };
  });

  directRoutes.sort((a, b) => b.finalAmount - a.finalAmount);
  const bestDirectRoute = directRoutes[0];

  if (maxHops <= 1 || fromCur === toCur) {
    return { best: bestDirectRoute, direct: bestDirectRoute, alternatives: directRoutes.slice(1, 4), savings: 0, savingsPct: 0 };
  }

  const candidatePaths = [...directRoutes];
  const optProvider = PROVIDERS[0];

  // 2-Hop Routes: fromCur -> Hub -> toCur
  for (const hub of relevantHubs) {
    const rateLeg1 = getPairRate(fromCur, hub, fromRates);
    if (!rateLeg1 || rateLeg1 <= 0) continue;

    const fee1Source = amount * optProvider.feePercent;
    const net1Source = amount - fee1Source;
    const amountAtHub = net1Source * rateLeg1;

    const hubRates = hubRatesMap[hub] || await fetchExchangeRates(hub).catch(() => null);
    if (hubRates) hubRatesMap[hub] = hubRates;

    const rateLeg2 = hubRates ? getPairRate(hub, toCur, hubRates) : getPairRate(hub, toCur);
    if (!rateLeg2 || rateLeg2 <= 0) continue;

    const fee2Hub  = amountAtHub * optProvider.feePercent;
    const net2Hub  = amountAtHub - fee2Hub;
    const finalAmount = net2Hub * rateLeg2;
    const fee2InSource = fee2Hub / rateLeg1;
    const totalFeeSource = fee1Source + fee2InSource;

    candidatePaths.push({
      hops: [fromCur, hub, toCur],
      legs: [
        { from: fromCur, to: hub, rate: rateLeg1, provider: optProvider.name, feePercent: optProvider.feePercent, feeSourceAmount: fee1Source, inputAmount: amount, outputAmount: amountAtHub },
        { from: hub, to: toCur, rate: rateLeg2, provider: optProvider.name, feePercent: optProvider.feePercent, feeSourceAmount: fee2InSource, inputAmount: amountAtHub, outputAmount: finalAmount }
      ],
      finalAmount, totalFeeSource, isDirect: false, providerSummary: 'Wise Multi-Hop'
    });
  }

  // 3-Hop Routes if maxHops >= 3
  if (maxHops >= 3) {
    const hubPairs = [['USD','EUR'],['EUR','USD'],['GBP','USD'],['USD','SGD'],['USD','JPY'],['AED','USD']];
    for (const [h1, h2] of hubPairs) {
      if (h1 === fromCur || h1 === toCur || h2 === fromCur || h2 === toCur) continue;

      const rate1 = getPairRate(fromCur, h1, fromRates);
      if (!rate1 || rate1 <= 0) continue;
      const fee1  = amount * optProvider.feePercent;
      const amtH1 = (amount - fee1) * rate1;

      const h1Rates = hubRatesMap[h1] || await fetchExchangeRates(h1).catch(() => null);
      if (h1Rates) hubRatesMap[h1] = h1Rates;

      const rate2 = h1Rates ? getPairRate(h1, h2, h1Rates) : getPairRate(h1, h2);
      if (!rate2 || rate2 <= 0) continue;
      const fee2  = amtH1 * optProvider.feePercent;
      const amtH2 = (amtH1 - fee2) * rate2;

      const h2Rates = hubRatesMap[h2] || await fetchExchangeRates(h2).catch(() => null);
      if (h2Rates) hubRatesMap[h2] = h2Rates;

      const rate3    = h2Rates ? getPairRate(h2, toCur, h2Rates) : getPairRate(h2, toCur);
      if (!rate3 || rate3 <= 0) continue;
      const fee3     = amtH2 * optProvider.feePercent;
      const finalAmt = (amtH2 - fee3) * rate3;
      const fee2Source = fee2 / rate1;
      const fee3Source = fee3 / (rate1 * rate2);
      const totalFeeSource = fee1 + fee2Source + fee3Source;

      candidatePaths.push({
        hops: [fromCur, h1, h2, toCur],
        legs: [
          { from: fromCur, to: h1, rate: rate1, provider: optProvider.name, feePercent: optProvider.feePercent, feeSourceAmount: fee1, inputAmount: amount, outputAmount: amtH1 },
          { from: h1, to: h2, rate: rate2, provider: optProvider.name, feePercent: optProvider.feePercent, feeSourceAmount: fee2Source, inputAmount: amtH1, outputAmount: amtH2 },
          { from: h2, to: toCur, rate: rate3, provider: optProvider.name, feePercent: optProvider.feePercent, feeSourceAmount: fee3Source, inputAmount: amtH2, outputAmount: finalAmt }
        ],
        finalAmount: finalAmt, totalFeeSource, isDirect: false, providerSummary: 'Wise 3-Hop Arbitrage'
      });
    }
  }

  candidatePaths.sort((a, b) => b.finalAmount - a.finalAmount);

  // De-duplicate by hop chain + provider
  const uniquePaths = [];
  const seenHops = new Set();
  for (const path of candidatePaths) {
    const key = path.hops.join('->') + ':' + path.providerSummary;
    if (!seenHops.has(key)) { seenHops.add(key); uniquePaths.push(path); }
  }

  const best     = uniquePaths[0];
  const direct   = bestDirectRoute;
  const savings  = Math.max(0, best.finalAmount - direct.finalAmount);
  const savingsPct = direct.finalAmount > 0 ? (savings / direct.finalAmount) * 100 : 0;

  return { best, direct, alternatives: uniquePaths.slice(1, 5), savings, savingsPct };
}
