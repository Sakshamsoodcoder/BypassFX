import { Fragment, useEffect, useRef } from 'react';
import { getCurrencyMeta } from '../../data/currencies';
import { formatCurrencyAmount } from '../../utils/format';
import Flag from '../common/Flag';

function FreshnessBadge({ isRestored, timestamp }) {
  const dateObj = new Date(timestamp);
  const isToday = new Date().toDateString() === dateObj.toDateString();
  const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = isToday ? timeStr : `${dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;

  if (isRestored) {
    return (
      <span
        className="badge-freshness-pill restored"
        id="resultFreshnessBadge"
        style={{ display: 'inline-flex' }}
        title={`Restored from your previous calculation at ${dateStr}. Click "Find Best Route" to recalculate with live rates.`}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span>Saved Result · {dateStr}</span>
      </span>
    );
  }
  return (
    <span
      className="badge-freshness-pill live"
      id="resultFreshnessBadge"
      style={{ display: 'inline-flex' }}
      title="Calculated using real-time European Central Bank rates."
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
      <span>Live FX Rate · Just now</span>
    </span>
  );
}

function RouteChain({ hops, best, amount }) {
  return hops.map((hopCode, idx) => {
    const meta = getCurrencyMeta(hopCode);
    const isSource = idx === 0;
    const isTarget = idx === hops.length - 1;
    const roleLabel = isSource ? 'Source' : isTarget ? 'Target' : `Hub ${idx}`;

    let nodeAmount = amount;
    if (isTarget) nodeAmount = best.finalAmount;
    else if (idx > 0 && best.legs && best.legs[idx - 1]) nodeAmount = best.legs[idx - 1].outputAmount;

    const leg = best.legs && best.legs[idx] ? best.legs[idx] : null;
    const providerName = leg ? leg.provider : 'Wise (0.45%)';
    const legFee = leg && leg.feePercent ? `${(leg.feePercent * 100).toFixed(2)}% fee` : 'Optimal';

    return (
      <Fragment key={idx}>
        <div className={`route-node${isTarget ? ' target-highlight' : ''}`}>
          <div className="node-flag"><Flag meta={meta} size="large" /></div>
          <span className="node-amount">{meta.symbol}{formatCurrencyAmount(nodeAmount, hopCode)}</span>
          <span className="node-code">{hopCode} · {roleLabel}</span>
        </div>
        {idx < hops.length - 1 && (
          <div className="route-edge">
            <span className="edge-provider-badge">{providerName}</span>
            <div className="edge-arrow">
              <span className="edge-line" />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
            <span className="edge-fee-info">{legFee}</span>
          </div>
        )}
      </Fragment>
    );
  });
}

/** Result card (CE-2 home.js renderConversionResult). Hidden when `view` is null. */
export default function ConversionResult({ view, isStale, onClear }) {
  const wrapperRef = useRef(null);

  // Smooth-scroll to a fresh calculation (not to a restored one)
  useEffect(() => {
    if (view && view.scroll) wrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [view]);

  if (!view) {
    return <div className="result-section-wrapper" id="resultSection" ref={wrapperRef} style={{ display: 'none' }} />;
  }

  const { fromCur, toCur, amount, result, timestamp, isRestored } = view;
  const fromMeta = getCurrencyMeta(fromCur);
  const toMeta = getCurrencyMeta(toCur);
  const { best, direct } = result;
  const allRoutes = [best, ...(result.alternatives || [])];

  return (
    <div className="result-section-wrapper show" id="resultSection" ref={wrapperRef} style={{ display: 'block' }}>
      <div className="result-card-main highlight">
        {/* Top Badges */}
        <div className="result-top-badge-row">
          <div className="result-badges-left">
            <span className="badge-best-route" id="resultStatusBadge">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
              </svg>{' '}
              <span>BEST ROUTE FOUND</span>
            </span>{' '}
            <FreshnessBadge isRestored={isRestored} timestamp={timestamp} />
          </div>
          <div className="result-badges-right">
            <span className="badge-savings-pill" id="resultSavingsBadge" style={{ display: 'inline-flex' }}>
              {result.savings > 0
                ? `⚡ +${toMeta.symbol}${formatCurrencyAmount(result.savings, toCur)} ${toCur} (+${result.savingsPct.toFixed(2)}%) vs Direct Route`
                : '✔ Direct Route is Optimal'}
            </span>{' '}
            <button type="button" className="btn-clear-result" id="btnClearResult" title="Clear this result" aria-label="Clear conversion result" onClick={onClear}>✕</button>
          </div>
        </div>

        {/* Input Modification / Stale Notice */}
        <div className="result-stale-notice" id="resultStaleNotice" style={{ display: isStale ? 'flex' : 'none' }}>
          {isStale && (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>
                Inputs modified. The result below reflects your previous calculation (<strong>{fromMeta.symbol}{formatCurrencyAmount(amount, fromCur)} {fromCur} ➔ {toCur}</strong>). Click <strong>Find Best Route</strong> to recalculate with live rates.
              </span>
            </>
          )}
        </div>

        {/* Summary Heading */}
        <div className="result-summary-heading" id="resultSummaryHeading">
          <div className="input-ref">Converting {fromMeta.symbol}{formatCurrencyAmount(amount, fromCur)} {fromCur}</div>
          <div className="output-hero">{toMeta.symbol}{formatCurrencyAmount(best.finalAmount, toCur)} <span>{toCur}</span></div>
        </div>

        {/* Path Node Visualization */}
        <div className="path-visualizer-container">
          <div className="path-visualizer-title">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
              <circle cx="4" cy="10" r="3" />
              <circle cx="16" cy="10" r="3" />
              <path d="M7 10h6" stroke="currentColor" strokeWidth="2" />
            </svg>{' '}
            <span>Optimal Graph Route</span>
          </div>
          <div className="route-chain-nodes" id="routeChainNodes">
            <RouteChain hops={best.hops || [fromCur, toCur]} best={best} amount={amount} />
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="result-metrics-grid">
          <div className="metric-box">
            <div className="metric-label">Final Received Amount</div>
            <div className="metric-val" id="metricFinalAmount">{toMeta.symbol}{formatCurrencyAmount(best.finalAmount, toCur)}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">Total Conversion Fee</div>
            <div className="metric-val" id="metricTotalFee">{fromMeta.symbol}{formatCurrencyAmount(best.totalFeeSource, fromCur)}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">Estimated Savings</div>
            <div className="metric-val green" id="metricSavings">
              {result.savings > 0 ? `+${toMeta.symbol}${formatCurrencyAmount(result.savings, toCur)}` : 'Optimal Direct'}
            </div>
          </div>
        </div>

        {/* Alternative Routes Comparison */}
        <div className="comparison-section">
          <div className="comparison-header">
            <h4>Compare Routes</h4>
            <span>Sorted by highest final yield</span>
          </div>
          <div className="routes-list" id="alternativeRoutesList">
            {allRoutes.map((r, i) => {
              const isBest = i === 0;
              const routeStr = r.hops ? r.hops.join(' → ') : `${fromCur} → ${toCur}`;
              const directAmt = (direct && typeof direct.finalAmount === 'number') ? direct.finalAmount : best.finalAmount;
              const diffVsDirect = r.finalAmount - directAmt;
              const diffFormatted = `${diffVsDirect >= 0 ? '+' : ''}${toMeta.symbol}${formatCurrencyAmount(diffVsDirect, toCur)}`;
              return (
                <div key={i} className={`route-compare-item${isBest ? ' best' : ''}`}>
                  <div className="route-path-str">
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{routeStr}</span>
                    {isBest && <span className="badge-mini-best">Best Yield</span>}
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginLeft: '6px' }}>({r.providerSummary || 'Optimal'})</span>
                  </div>
                  <div className="route-outcome">
                    <div className="outcome-amt">{toMeta.symbol}{formatCurrencyAmount(r.finalAmount, toCur)}</div>
                    <div className={`outcome-diff${diffVsDirect >= 0 ? ' positive' : ''}`}>
                      {isBest && result.savings > 0 ? `${diffFormatted} vs Direct` : `${r.hops ? r.hops.length - 1 : 1} hop(s)`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
