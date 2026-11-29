// Session #37 — infinite live-price marquee. Prices "tick" (tiny simulated jitter around the
// live/fallback price) with a green/red flash. Hover pauses; click jumps to the coin in 3D.
import { useEffect, useState } from 'react';
import { COINS } from '../../data/coins';
import { fmtUsd, type Market } from '../../hooks/useCoinData';
import { scrollToCoin } from '../../hooks/useScrollProgress';
import { reducedMotion } from '../../store';
import { CoinIcon } from './CoinIcon';

export function Ticker({ data }: { data: Record<string, Market> }) {
  const [jitter, setJitter] = useState<Record<string, number>>({});
  const [flash, setFlash] = useState<Record<string, 'up' | 'down'>>({});

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      const c = COINS[Math.floor(Math.random() * COINS.length)];
      const d = (Math.random() - 0.5) * 0.004; // ±0.2%
      setJitter((j) => ({ ...j, [c.id]: (j[c.id] ?? 0) + d }));
      setFlash((f) => ({ ...f, [c.id]: d >= 0 ? 'up' : 'down' }));
      setTimeout(() => setFlash((f) => { const n = { ...f }; delete n[c.id]; return n; }), 700);
    }, 900);
    return () => clearInterval(id);
  }, []);

  const items = (sfx: string, hidden = false) => COINS.map((c, i) => {
    const m = data[c.id];
    const price = m.price * (1 + (jitter[c.id] ?? 0));
    const ch = m.change24h + (jitter[c.id] ?? 0) * 100;
    return (
      <button key={c.id + sfx} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined} className={'tick ' + (flash[c.id] ? 'tick--' + flash[c.id] : '')} onClick={() => scrollToCoin(i)} aria-label={`${c.name} ${fmtUsd(price)}, show in 3D`}>
        <CoinIcon id={c.id} size={26} />
        <b>{c.ticker}</b>
        <span className="tabular">{fmtUsd(price)}</span>
        <span className={'tabular ' + (ch >= 0 ? 'change--up' : 'change--down')}>{ch >= 0 ? '▲' : '▼'} {Math.abs(ch).toFixed(2)}%</span>
      </button>
    );
  });

  return (
    <section className="ticker" aria-label="Live prices">
      <div className="ticker__track">
        <div className="ticker__row">{items('a')}{items('b', true)}{items('c', true)}{items('d', true)}</div>
      </div>
    </section>
  );
}
