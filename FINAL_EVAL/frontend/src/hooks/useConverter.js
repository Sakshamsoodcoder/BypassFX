import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import { findBestArbitrageRoute } from '../services/arbitrage';

const LATEST_RESULT_KEY = 'bypassfx_latest_result';
const LOCAL_HISTORY_KEY = 'bypassfx_history';

function latestResultStorageKey(session) {
  const userId = session && (session.id || session._id || session.email);
  return userId ? `${LATEST_RESULT_KEY}_${userId}` : `${LATEST_RESULT_KEY}_guest`;
}

/** Rebuild a displayable result from the newest MongoDB history record (CE-2 fallback). */
function resultFromHistoryDoc(doc) {
  const hops = (doc.hops && doc.hops.length > 0) ? doc.hops : [doc.from, doc.to];
  return {
    fromCur: doc.from,
    toCur: doc.to,
    amount: doc.fromAmount,
    maxHops: doc.maxHops || 3,
    timestamp: new Date(doc.createdAt).getTime(),
    result: {
      best: {
        hops,
        legs: doc.legs || [],
        finalAmount: doc.toAmount,
        totalFeeSource: doc.fromAmount * 0.0045,
        isDirect: hops.length <= 2,
        providerSummary: doc.provider || 'Optimal Route'
      },
      direct: {
        hops: [doc.from, doc.to],
        legs: [],
        finalAmount: doc.toAmount - (doc.savings || 0),
        totalFeeSource: 0,
        isDirect: true,
        providerSummary: 'Direct Route'
      },
      alternatives: [],
      savings: doc.savings || 0,
      savingsPct: doc.savingsPct || 0
    }
  };
}

/**
 * Converter state + actions for the home page (CE-2 home.js sections 7–9, 16):
 * form values, route calculation, result persistence/restore, and the
 * MongoDB-backed recent history list.
 */
export default function useConverter() {
  const { session, isLoggedIn } = useAuth();
  const location = useLocation();

  // Presets handed over from the profile page ("Re-run") — read once.
  const [preset] = useState(() => (location.state && location.state.preset) || null);

  const [fromCur, setFromCur] = useState(preset?.from || 'INR');
  const [toCur, setToCur] = useState(preset?.to || 'EUR');
  const [amount, setAmount] = useState(preset?.amount != null ? String(preset.amount) : '10000');
  const [maxHops, setMaxHops] = useState('3');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState(null); // displayed result: { fromCur, toCur, amount, maxHops, result, timestamp, isRestored, scroll }
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [history, setHistory] = useState([]);

  // ─── Recent history (MongoDB) ────────────────────────────────────────────
  const loadHistory = useCallback(async () => {
    try {
      if (api.isLoggedIn()) {
        const res = await api.history.getAll({ limit: 10 });
        setHistory((res && res.data) || []);
      } else {
        setHistory([]);
      }
    } catch (e) {
      console.error('History render error:', e);
    }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory, isLoggedIn]);

  // ─── Restore the latest saved result (unless presets were handed over) ───
  useEffect(() => {
    if (preset) return undefined;
    let cancelled = false;

    (async () => {
      const storageKey = latestResultStorageKey(api.getSession());
      let saved = null;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) saved = JSON.parse(raw);
      } catch (err) {
        console.warn('Error reading saved conversion from localStorage:', err);
        try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
      }

      // Secondary fallback: most recent MongoDB record
      if (!saved && api.isLoggedIn()) {
        try {
          const res = await api.history.getAll({ limit: 1 });
          if (res && res.data && res.data.length > 0) {
            saved = resultFromHistoryDoc(res.data[0]);
            try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { /* ignore */ }
          }
        } catch (e) {
          console.warn('Could not fetch backend history fallback:', e);
        }
      }

      if (cancelled || !saved || !saved.result || !saved.result.best) return;
      const { fromCur: f, toCur: t, amount: a, maxHops: h, result, timestamp } = saved;
      if (!f || !t || isNaN(a) || a <= 0 || !result.best.finalAmount) return;

      setFromCur(f);
      setToCur(t);
      setAmount(String(a));
      if (h) setMaxHops(String(h));
      setView({ fromCur: f, toCur: t, amount: parseFloat(a), maxHops: parseInt(h || 3, 10), result, timestamp: timestamp || Date.now(), isRestored: true, scroll: false });
    })();

    return () => { cancelled = true; };
  }, [preset]);

  // ─── Route calculation ───────────────────────────────────────────────────
  const calculate = useCallback(async (f, t, amountValue, hopsValue) => {
    if (!api.getSession()) {
      setAuthModalOpen(true);
      return;
    }

    const amt = parseFloat(amountValue);
    const hops = parseInt(hopsValue, 10);

    if (isNaN(amt) || amt <= 0) {
      window.alert('Please enter a valid conversion amount greater than 0.');
      document.getElementById('convertAmount')?.focus();
      return;
    }
    if (f === t) {
      window.alert('Source and destination currencies must be different.');
      return;
    }

    setBusy(true);
    try {
      const result = await findBestArbitrageRoute(f, t, amt, hops);
      const timestamp = Date.now();
      setView({ fromCur: f, toCur: t, amount: amt, maxHops: hops, result, timestamp, isRestored: false, scroll: true });

      // Persist to MongoDB history (CE-2 always records maxHops: 3)
      if (api.isLoggedIn()) {
        api.history.save({
          from: f,
          to: t,
          fromAmount: amt,
          toAmount: result.best.finalAmount,
          savings: result.savings,
          savingsPct: result.savingsPct,
          route: result.best.hops.join(' → '),
          provider: result.best.providerSummary,
          isOptimal: result.savings > 0,
          hops: result.best.hops,
          legs: result.best.legs,
          maxHops: 3
        }).then(loadHistory).catch((err) => console.error('History save to API error:', err));
      }

      try {
        localStorage.setItem(latestResultStorageKey(api.getSession()), JSON.stringify({
          fromCur: f, toCur: t, amount: amt, maxHops: hops, timestamp, result
        }));
      } catch (e) {
        console.warn('Could not save latest conversion result locally:', e);
      }
    } catch (err) {
      console.error('Conversion calculation error:', err);
      window.alert('Unable to calculate optimal route at this moment. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }, [loadHistory]);

  const submit = () => calculate(fromCur, toCur, amount, maxHops);

  /** History "Re-run": load the values into the form and calculate immediately. */
  const rerun = (f, t, a) => {
    setFromCur(f);
    setToCur(t);
    setAmount(String(a));
    calculate(f, t, a, maxHops);
  };

  const swap = () => {
    setFromCur(toCur);
    setToCur(fromCur);
  };

  const clearResult = () => {
    try { localStorage.removeItem(latestResultStorageKey(api.getSession())); } catch { /* ignore */ }
    setView(null);
  };

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear your saved conversion history?')) return;
    if (api.isLoggedIn()) {
      try {
        await api.history.clearAll();
      } catch (err) {
        console.error('Clear history error:', err);
      }
    }
    localStorage.removeItem(LOCAL_HISTORY_KEY);
    clearResult();
    loadHistory();
  };

  /** Currency grid tile click: set as target (or USD if it is the source) and jump to the converter. */
  const pickTargetCurrency = (code) => {
    setToCur(fromCur !== code ? code : 'USD');
    document.getElementById('converterSection')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Stale notice: inputs changed since the displayed result was calculated
  const curAmount = parseFloat(amount);
  const isStale = !!view && (
    isNaN(curAmount) ||
    Math.abs(curAmount - view.amount) > 0.001 ||
    fromCur !== view.fromCur ||
    toCur !== view.toCur
  );

  return {
    session,
    fromCur, setFromCur, toCur, setToCur, amount, setAmount, maxHops, setMaxHops,
    busy, view, isStale, history,
    authModalOpen, setAuthModalOpen,
    submit, rerun, swap, clearResult, clearHistory, pickTargetCurrency
  };
}
