import { Fragment, useEffect, useRef, useState } from 'react';
import {
  CategoryScale,
  Chart,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js';
import { formatRate } from '../../services/marketData';

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip);

const TIMEFRAMES = ['1H', '24H', '7D', '1M', '1Y'];
const CURVES = [
  { key: 'mid', id: 'toggleMidCurve', dot: 'color-mid', label: 'Mid-Market', index: 0 },
  { key: 'wise', id: 'toggleWiseCurve', dot: 'color-wise', label: 'Wise Route', index: 1 },
  { key: 'bank', id: 'toggleBankCurve', dot: 'color-bank', label: 'Bank Spread', index: 2 }
];

// Dashed crosshair + glowing node on the hovered point (CE-2 customCrosshairPlugin)
const customCrosshairPlugin = {
  id: 'customCrosshairPlugin',
  afterDraw: (chart) => {
    try {
      const activeElements = (chart.tooltip && typeof chart.tooltip.getActiveElements === 'function')
        ? chart.tooltip.getActiveElements()
        : chart.tooltip?._active;
      if (activeElements && activeElements.length > 0 && activeElements[0]?.element) {
        const { ctx } = chart;
        const { x, y } = activeElements[0].element;
        if (x == null || y == null || !chart.scales?.y) return;
        const topY = chart.scales.y.top;
        const bottomY = chart.scales.y.bottom;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(x, bottomY);
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(22, 163, 74, 0.45)';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#16A34A';
        ctx.shadowColor = '#22C55E';
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 10, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    } catch {
      // Defensive safeguard against unexpected render errors
    }
  }
};

function createGradients(ctx) {
  try {
    const gradientMid = ctx.createLinearGradient(0, 0, 0, 380);
    gradientMid.addColorStop(0, 'rgba(22, 163, 74, 0.22)');
    gradientMid.addColorStop(0.5, 'rgba(22, 163, 74, 0.06)');
    gradientMid.addColorStop(1, 'rgba(22, 163, 74, 0.0)');
    const gradientWise = ctx.createLinearGradient(0, 0, 0, 380);
    gradientWise.addColorStop(0, 'rgba(2, 132, 199, 0.15)');
    gradientWise.addColorStop(1, 'rgba(2, 132, 199, 0.0)');
    return { gradientMid, gradientWise };
  } catch {
    return { gradientMid: 'rgba(22, 163, 74, 0.1)', gradientWise: 'transparent' };
  }
}

/** Main chart card: curve toggles, timeframe switch, overlay stats, Chart.js canvas, frosted tooltip. */
export default function ChartStudio({ engine }) {
  const { state: s, chartRef, applyPairAndTimeframe, manualRefresh } = engine;
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const [visibleCurves, setVisibleCurves] = useState({ mid: true, wise: true, bank: false });
  const curvesRef = useRef(visibleCurves);
  curvesRef.current = visibleCurves;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const { gradientMid, gradientWise } = createGradients(ctx);
    const curves = curvesRef.current;

    // Frosted glass tooltip renderer (CE-2 handleCustomTooltip)
    const handleCustomTooltip = ({ tooltip }) => {
      try {
        const el = tooltipRef.current;
        if (!el) return;
        if (!tooltip || tooltip.opacity === 0) {
          el.style.opacity = '0';
          return;
        }
        if (tooltip.dataPoints && tooltip.dataPoints.length > 0) {
          const d = s.chartData;
          const dataIndex = tooltip.dataPoints[0].dataIndex;
          if (dataIndex == null || !d.midRates || d.midRates[dataIndex] == null) return;
          const midVal = d.midRates[dataIndex];
          const wiseVal = d.wiseRates[dataIndex] || (midVal * 0.9955);
          const bankVal = d.bankRates[dataIndex] || (midVal * 0.9700);
          const startRate = d.midRates[0] || midVal;
          const delta = midVal - startRate;
          const deltaPct = startRate > 0 ? ((delta / startRate) * 100).toFixed(2) : '0.00';
          const isUp = delta >= 0;
          const q = (id) => el.querySelector(`#${id}`);

          q('ttTime').textContent = d.labels[dataIndex] || '';
          q('ttPair').textContent = `${s.base}/${s.target}`;
          q('ttRate').textContent = formatRate(midVal, s.target);
          const ttDelta = q('ttDelta');
          ttDelta.textContent = `${isUp ? '+' : ''}${deltaPct}%`;
          ttDelta.className = `tooltip-delta ${isUp ? 'up' : 'down'}`;
          q('ttWise').textContent = formatRate(wiseVal, s.target);
          q('ttBank').textContent = formatRate(bankVal, s.target);

          el.style.left = `${tooltip.caretX}px`;
          el.style.top = `${tooltip.caretY}px`;
          el.style.opacity = '1';
        }
      } catch {
        // Ignore tooltip render glitches
      }
    };

    let chart = null;
    try {
      chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: s.chartData.labels || [],
          datasets: [
            {
              label: 'Mid-Market Rate',
              data: s.chartData.midRates || [],
              borderColor: '#16A34A',
              borderWidth: 2.8,
              backgroundColor: gradientMid,
              fill: true,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 6,
              pointHoverBackgroundColor: '#16A34A',
              pointHoverBorderColor: '#FFFFFF',
              pointHoverBorderWidth: 2,
              hidden: !curves.mid,
              order: 1
            },
            {
              label: 'Wise Optimal Route',
              data: s.chartData.wiseRates || [],
              borderColor: '#0284C7',
              borderWidth: 2,
              backgroundColor: gradientWise,
              borderDash: [5, 5],
              fill: false,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: '#0284C7',
              pointHoverBorderColor: '#FFFFFF',
              pointHoverBorderWidth: 2,
              hidden: !curves.wise,
              order: 2
            },
            {
              label: 'Bank Wire Spread',
              data: s.chartData.bankRates || [],
              borderColor: '#DC2626',
              borderWidth: 1.8,
              borderDash: [3, 3],
              fill: false,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 5,
              pointHoverBackgroundColor: '#DC2626',
              pointHoverBorderColor: '#FFFFFF',
              pointHoverBorderWidth: 2,
              hidden: !curves.bank,
              order: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          animation: { duration: 400, easing: 'easeOutCubic' },
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false, external: handleCustomTooltip }
          },
          scales: {
            x: {
              grid: { color: 'rgba(11, 59, 42, 0.05)', drawBorder: false },
              ticks: {
                color: '#55705F',
                font: { family: 'Inter', size: 11, weight: '500' },
                maxRotation: 0,
                maxTicksLimit: 8
              }
            },
            y: {
              grid: { color: 'rgba(11, 59, 42, 0.06)', drawBorder: false },
              ticks: {
                color: '#55705F',
                font: { family: 'IBM Plex Mono', size: 11 },
                callback: (value) => formatRate(value, s.target)
              }
            }
          }
        },
        plugins: [customCrosshairPlugin]
      });
    } catch (err) {
      console.error('Failed to instantiate Chart.js:', err);
    }
    chartRef.current = chart;

    return () => {
      chartRef.current = null;
      try { chart?.destroy(); } catch { /* already torn down */ }
    };
  }, [s, chartRef]);

  const toggleCurve = (curve) => {
    const next = !visibleCurves[curve.key];
    setVisibleCurves((v) => ({ ...v, [curve.key]: next }));
    const chart = chartRef.current;
    if (chart) {
      chart.setDatasetVisibility(curve.index, next);
      chart.update();
    }
  };

  const cur = s.target;
  const rate = s.currentRate;
  const dayOpen = s.dayOpenRate || rate;
  const delta = rate - dayOpen;
  const deltaPct = dayOpen > 0 ? ((delta / dayOpen) * 100).toFixed(2) : '0.00';
  const sign = delta >= 0 ? '+' : '';
  const isUp = delta >= 0;

  return (
    <section className="chart-studio-card" id="chartStudio">
      {/* Studio Header & Toolbar */}
      <div className="studio-header">
        <div className="studio-title-block">
          <div className="studio-pair-heading">
            <span className="studio-pair-text" id="studioPairTitle">{`${s.base} / ${s.target} Mid-Market Live Stream`}</span>
            <div className="live-status-pill" id="liveStatusPill">
              <span className="live-pulse-dot" />{' '}
              <span>LIVE</span>
            </div>
          </div>
          <p className="studio-subtitle">ECB Benchmark Data & Simulated Continuous Tick Frequency</p>
        </div>
        {/* Studio Controls Right */}
        <div className="studio-actions-right">
          {/* Curve Dataset Toggles */}
          <div className="curve-toggles-bar">
            {CURVES.map((c, i) => (
              <Fragment key={c.key}>
                {i > 0 && ' '}
                <button
                  type="button"
                  className={`curve-toggle-btn${visibleCurves[c.key] ? ' active' : ''}`}
                  data-curve={c.key}
                  id={c.id}
                  onClick={() => toggleCurve(c)}
                >
                  <span className={`curve-dot ${c.dot}`} />{' '}
                  <span>{c.label}</span>
                </button>
              </Fragment>
            ))}
          </div>
          {/* Timeframe Range Switcher */}
          <div className="timeframe-switch-deck" role="tablist" aria-label="Chart Timeframes">
            {TIMEFRAMES.map((tf, i) => (
              <Fragment key={tf}>
                {i > 0 && ' '}
                <button
                  type="button"
                  className={`tf-btn${s.activeTf === tf ? ' active' : ''}`}
                  data-tf={tf}
                  role="tab"
                  aria-selected={s.activeTf === tf ? 'true' : 'false'}
                  onClick={() => applyPairAndTimeframe(s.base, s.target, tf)}
                >
                  {tf}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
      {/* Studio Main Chart Overlay & Canvas Area */}
      <div className="studio-body-layout">
        {/* Chart Big Stats Floating Overlay */}
        <div className="chart-stats-overlay">
          <div className="overlay-rate-group">
            <span className="overlay-label">CURRENT RATE</span>
            <div className="overlay-value-wrap">
              <span className="overlay-rate-main" id="chartMainRate">{formatRate(rate, cur)}</span>{' '}
              <span className="overlay-cur-code" id="chartTargetCode">{cur}</span>
            </div>
            <div className={`overlay-delta-badge ${isUp ? 'up' : 'down'}`} id="chartDeltaBadge">
              <span className="delta-arrow">▲</span>{' '}
              <span id="chartDeltaValue">{`${sign}${formatRate(delta, cur, 4)} (${sign}${deltaPct}%)`}</span>
            </div>
          </div>
          {/* Benchmark Curve Indicators (P50/P75/P90/P99 inspired) */}
          <div className="benchmark-pills-row">
            <div className="benchmark-item">
              <div className="bench-head">
                <span className="bench-dot color-mid" />{' '}
                <span className="bench-name">Mid-Market</span>
              </div>
              <span className="bench-val" id="benchMidVal">{formatRate(rate, cur)}</span>
            </div>
            <div className="benchmark-item">
              <div className="bench-head">
                <span className="bench-dot color-wise" />{' '}
                <span className="bench-name">Wise Yield</span>
              </div>
              <span className="bench-val highlight" id="benchWiseVal">{formatRate(rate * 0.9955, cur)}</span>
            </div>
            <div className="benchmark-item">
              <div className="bench-head">
                <span className="bench-dot color-bank" />{' '}
                <span className="bench-name">Bank Wire</span>
              </div>
              <span className="bench-val muted" id="benchBankVal">{formatRate(rate * 0.9700, cur)}</span>
            </div>
          </div>
        </div>
        {/* HTML5 Canvas Container */}
        <div className="chart-canvas-wrapper" id="canvasWrapper">
          <canvas id="mainRateChart" ref={canvasRef} />
          {/* Custom Frosted Glass Tooltip (filled imperatively by the Chart.js external handler) */}
          <div className="chart-custom-tooltip" id="chartCustomTooltip" style={{ opacity: '0' }} ref={tooltipRef}>
            <div className="tooltip-header">
              <span className="tooltip-time" id="ttTime">10:45:20 AM</span>{' '}
              <span className="tooltip-pair" id="ttPair">USD/INR</span>
            </div>
            <div className="tooltip-rate-row">
              <span className="tooltip-rate" id="ttRate">86.8520</span>{' '}
              <span className="tooltip-delta up" id="ttDelta">+0.14%</span>
            </div>
            <div className="tooltip-sub-details" id="ttDetails">
              <div className="tt-detail-row">
                <span>Wise Optimal:</span>{' '}
                <strong id="ttWise">86.4611</strong>
              </div>
              <div className="tt-detail-row">
                <span>Bank Spread:</span>{' '}
                <strong id="ttBank">84.2464</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Studio Footer Info Bar */}
      <div className="studio-footer-bar">
        <div className="footer-left-stats">
          <div className="stat-pill">
            <span className="label">MARKET STATUS:</span>{' '}
            <span className="val green">
              <span className="tiny-dot" />{' '}OPEN (24/5 FX)
            </span>
          </div>
          <div className="stat-pill">
            <span className="label">DATA POINTS:</span>{' '}
            <span className="val" id="statDataPoints">{s.chartData.labels.length}</span>
          </div>
          <div className="stat-pill">
            <span className="label">TICK CADENCE:</span>{' '}
            <span className="val">2.5s Stream</span>
          </div>
        </div>
        <div className="footer-right-sync">
          <span>Last Synced:</span>{' '}
          <strong id="lastSyncedTime">{s.lastSynced}</strong>{' '}
          <button type="button" className="btn-refresh-pulse" id="btnManualRefresh" title="Force Refresh Rates" onClick={manualRefresh}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 4v6h-6" />
              <path d="M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
