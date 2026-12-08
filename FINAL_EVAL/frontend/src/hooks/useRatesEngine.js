import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  CORRIDORS,
  LIVE_POLL_INTERVAL_MS,
  LIVE_TICK_INTERVAL_MS,
  buildCorridorRow,
  calculateCrossRate,
  fetchAllCorridorLiveRates,
  formatTimestamp,
  generateIntradaySeries,
  loadHistoricalData,
  pollLatestRate
} from '../services/marketData';

function seedState() {
  // Seed a baseline intraday series synchronously so the chart starts with valid data (CE-2 init)
  const liveRates = {};
  const fallbackRate = calculateCrossRate(liveRates, 'USD', 'INR');
  const chartData = generateIntradaySeries(fallbackRate, 60, '1H');
  return {
    base: 'USD',
    target: 'INR',
    timeframe: '1H',
    currentRate: fallbackRate,
    previousRate: fallbackRate,
    dayOpenRate: chartData.midRates[0] || fallbackRate,
    sessionHigh: Math.max(...chartData.midRates),
    sessionLow: Math.min(...chartData.midRates),
    chartData,
    // quick chip / timeframe pill highlight is only refreshed once data has loaded (as in CE-2)
    activeChip: { base: 'USD', target: 'INR' },
    activeTf: '1H',
    corridorLiveRates: liveRates,
    lastSynced: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  };
}

function buildRows(liveRates, filter) {
  return CORRIDORS
    .filter((c) => filter === 'all' || c.category === filter)
    .map((c) => buildCorridorRow(liveRates, c));
}

/**
 * Live Rates engine (CE-2 charts.js sections 2, 8, 9, 13). Mutable market
 * state lives in a ref like the original; `refresh()` re-renders the page
 * after each mutation. The Chart.js instance is registered through `chartRef`.
 */
export default function useRatesEngine() {
  const stateRef = useRef(null);
  if (stateRef.current === null) stateRef.current = seedState();
  const chartRef = useRef(null);
  const aliveRef = useRef(true);
  const filterRef = useRef('all');
  const [, refresh] = useReducer((n) => n + 1, 0);
  const [activeFilter, setActiveFilter] = useState('all');
  const [corridorRows, setCorridorRows] = useState(() => buildRows(stateRef.current.corridorLiveRates, 'all'));

  const touchSync = () => {
    stateRef.current.lastSynced = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    refresh();
  };

  const renderCorridorTable = useCallback((filter) => {
    setCorridorRows(buildRows(stateRef.current.corridorLiveRates, filter));
  }, []);

  const applyPairAndTimeframe = useCallback(async (newBase, newTarget, newTf) => {
    const s = stateRef.current;
    const tf = newTf || s.timeframe;
    if (newBase === newTarget) {
      alert('Base and target currencies must be different.');
      return;
    }
    s.base = newBase;
    s.target = newTarget;
    s.timeframe = tf;
    refresh(); // dropdown triggers reflect the selection immediately

    const dataset = await loadHistoricalData(s.corridorLiveRates, s.base, s.target, s.timeframe);
    if (!aliveRef.current) return;
    s.chartData = dataset;
    const rates = dataset.midRates;
    if (rates.length > 0) {
      s.currentRate = rates[rates.length - 1];
      s.dayOpenRate = rates[0];
      s.sessionHigh = Math.max(...rates);
      s.sessionLow = Math.min(...rates);
    }
    s.activeChip = { base: s.base, target: s.target };
    s.activeTf = s.timeframe;

    const chart = chartRef.current;
    if (chart) {
      chart.data.labels = s.chartData.labels;
      chart.data.datasets[0].data = s.chartData.midRates;
      chart.data.datasets[1].data = s.chartData.wiseRates;
      chart.data.datasets[2].data = s.chartData.bankRates;
      chart.update();
    }
    touchSync();
  }, []);

  const refreshCorridors = useCallback(async () => {
    await fetchAllCorridorLiveRates(stateRef.current.corridorLiveRates);
    if (aliveRef.current) renderCorridorTable(filterRef.current);
  }, [renderCorridorTable]);

  const changeFilter = useCallback((filter) => {
    filterRef.current = filter;
    setActiveFilter(filter);
    renderCorridorTable(filter);
  }, [renderCorridorTable]);

  // Bootstrap: live pair load, corridor quotes, 2.5s micro-ticks and 20s API sync
  useEffect(() => {
    aliveRef.current = true;
    const s = stateRef.current;

    const pushLiveTick = () => {
      const chart = chartRef.current;
      if (!chart || s.timeframe !== '1H') return;
      const delta = (Math.random() - 0.495) * (s.currentRate * 0.00025);
      const newRate = s.currentRate + delta;
      s.previousRate = s.currentRate;
      s.currentRate = newRate;
      if (newRate > s.sessionHigh) s.sessionHigh = newRate;
      if (newRate < s.sessionLow) s.sessionLow = newRate;

      const d = s.chartData;
      d.labels.push(formatTimestamp(new Date(), '1H'));
      d.midRates.push(newRate);
      d.wiseRates.push(newRate * 0.9955);
      d.bankRates.push(newRate * 0.9700);
      if (d.labels.length > 60) {
        d.labels.shift();
        d.midRates.shift();
        d.wiseRates.shift();
        d.bankRates.shift();
      }
      chart.update('none'); // silent live update
      touchSync();
    };

    const pollLiveRateFromAPI = async () => {
      const apiRate = await pollLatestRate(s.base, s.target);
      if (apiRate != null && aliveRef.current) {
        s.previousRate = s.currentRate;
        s.currentRate = apiRate;
        touchSync();
      }
    };

    // per-run flag: under StrictMode the first run is torn down before its async bootstrap finishes
    let cancelled = false;
    let tickTimer = null;
    let pollTimer = null;
    (async () => {
      try {
        await applyPairAndTimeframe(s.base, s.target, '1H');
      } catch {
        console.warn('Initial live API pair fetch failed, continuing with live stream.');
      }
      if (cancelled) return;
      refreshCorridors();
      tickTimer = setInterval(pushLiveTick, LIVE_TICK_INTERVAL_MS);
      pollTimer = setInterval(pollLiveRateFromAPI, LIVE_POLL_INTERVAL_MS);
    })();

    return () => {
      cancelled = true;
      aliveRef.current = false;
      clearInterval(tickTimer);
      clearInterval(pollTimer);
    };
  }, [applyPairAndTimeframe, refreshCorridors]);

  return {
    state: stateRef.current,
    chartRef,
    applyPairAndTimeframe,
    activeFilter,
    changeFilter,
    corridorRows,
    manualRefresh: () => {
      const s = stateRef.current;
      applyPairAndTimeframe(s.base, s.target);
      refreshCorridors();
    }
  };
}
