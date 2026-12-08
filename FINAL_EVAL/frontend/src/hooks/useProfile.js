import { useCallback, useEffect, useState } from 'react';
import { getSession, history as historyApi, user as userApi } from '../services/api';
import { FRANKFURTER_BASE } from '../services/marketData';
import { PROFILE_BASE_RATES, tickerValues } from '../utils/profileStats';

/**
 * Profile page data (CE-2 profile.html inline script): profile → history →
 * ticker, in that order. ProtectedRoute already guarantees a token; a 401
 * from the API clears the session and AuthContext redirects to /login.
 */
export default function useProfile() {
  const [account, setAccount] = useState(null); // { name, email, id, authProvider, avatar, joined, fromApi }
  const [navName, setNavName] = useState(''); // CE-2 sets the navbar greeting once, after loading
  const [items, setItems] = useState([]);
  const [loadedHistory, setLoadedHistory] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [ticker, setTicker] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let acct;
      try {
        const res = await userApi.getProfile();
        const u = (res && res.user) || getSession() || {};
        const name = u.name || 'Member';
        acct = {
          name,
          email: u.email || '—',
          id: u.id || u._id || '',
          authProvider: u.authProvider || 'local',
          avatar: u.avatar || '',
          joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '—',
          fromApi: true
        };
      } catch (e) {
        if (cancelled) return;
        console.error('Profile fetch error:', e);
        const session = getSession();
        if (!session) return; // AuthContext handles the redirect to /login
        acct = { name: session.name || 'Member', email: session.email || '', id: session.id || '', fromApi: false };
      }
      if (cancelled) return;
      setAccount(acct);

      let list = [];
      try {
        const histRes = await historyApi.getAll({ limit: 100 });
        list = (histRes && histRes.data) || [];
      } catch (err) {
        console.error('History fetch failed:', err);
      }
      if (cancelled) return;
      setItems(list);
      setLoadedHistory(list);
      setHistoryLoaded(true);
      setNavName(acct.name);

      // Seed ticker with base rates immediately, then try live
      setTicker(tickerValues(PROFILE_BASE_RATES));
      try {
        const ratesRes = await fetch(`${FRANKFURTER_BASE}/latest?base=USD`);
        if (ratesRes.ok) {
          const data = await ratesRes.json();
          if (!cancelled && data && data.rates) setTicker(tickerValues(data.rates));
        }
      } catch {
        // keep base rates
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const clearAll = useCallback(async () => {
    if (!confirm('Clear your entire conversion history?')) return;
    try {
      await historyApi.clearAll();
      setItems([]);
    } catch (err) {
      alert('Failed: ' + (err.message || err));
    }
  }, []);

  const updateAccount = useCallback((updated) => {
    setAccount((a) => ({ ...a, name: updated.name, email: updated.email, edited: true }));
  }, []);

  return { account, navName, items, loadedHistory, historyLoaded, ticker, clearAll, updateAccount };
}
