// Static top marquee ticker for auth pages (CE-2 js/ticker.js) — no external API calls.
const STATIC_PAIRS = ['USD/INR', 'EUR/USD', 'GBP/INR', 'USD/JPY', 'AUD/USD', 'EUR/GBP', 'USD/AED', 'USD/CAD'];

export default function AuthTicker() {
  const items = [...STATIC_PAIRS, ...STATIC_PAIRS]; // doubled for a seamless loop
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track" id="tickerTrack">
        {items.map((label, i) => (
          <span key={i} className="tick up"><b>{label}</b> Active Corridor ●</span>
        ))}
      </div>
    </div>
  );
}
