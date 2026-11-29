// Section B overlay — details for the active coin. Lines slide/blur out and the next slide/blur in, staggered.
import type { CSSProperties } from 'react';
import { COINS } from '../../data/coins';
import { fmtBig, fmtUsd, type Market } from '../../hooks/useCoinData';
import { useStore } from '../../store';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';

// Session #61: framer-motion AnimatePresence mode="wait" replaced by a pure CSS enter animation
// (.fx-in in globals.css: opacity/transform only = compositor thread, no JS per frame). The new coin's
// text appears together with the new coin; nothing waits for the old text to exit first.
const fx = (k: number) => ({ className: 'fx-in', style: { animationDelay: `${k * 30}ms` } as CSSProperties });
const cx = (k: number, cls: string) => ({ ...fx(k), className: 'fx-in ' + cls });

export function CoinDetails({ data }: { data: Record<string, Market> }) {
  const active = useStore((s) => s.active);
  const i = Math.max(0, active);
  const c = COINS[i];
  const m = data[c.id];
  const up = m.change24h >= 0;

  return (
    <div className="details" aria-live="polite">
      <div key={c.id + '-l'} className="details__left">
          <div {...cx(0, 'details__index')}>
            <span className="accent">{String(i + 1).padStart(2, '0')}</span> / {String(COINS.length).padStart(2, '0')}
          </div>
          <div {...cx(1, 'details__title')}>
            <CoinIcon id={c.id} size={46} />
            <h2>
              {c.name} <span className="muted">{c.ticker}</span>
            </h2>
          </div>
          <p {...cx(2, 'details__desc')}>{c.description}</p>
          <div {...cx(3, 'details__ctas')}>
            <Button magnetic>Buy {c.ticker}</Button>
            <Button variant="ghost">View chart</Button>
          </div>
      </div>

      <div key={c.id + '-r'} className="details__right glass">
          <div {...cx(0, 'details__price-label muted')}>
            Price {m.live ? <span className="live">● Live</span> : <span className="muted">(cached)</span>}
          </div>
          <div {...cx(1, 'details__price')}>
            <span className="tabular">{fmtUsd(m.price)}</span>
            <span className={'change ' + (up ? 'change--up' : 'change--down')}>
              {up ? '▲' : '▼'} {Math.abs(m.change24h).toFixed(2)}%
            </span>
          </div>
          <div {...cx(2, 'details__spark')}>
            <Sparkline data={m.sparkline} width={260} height={64} />
            <span className="muted small">7d</span>
          </div>
          <dl {...cx(3, 'details__stats')}>
            <div><dt>Market cap</dt><dd className="tabular">{fmtBig(m.marketCap)}</dd></div>
            <div><dt>24h volume</dt><dd className="tabular">{fmtBig(m.volume)}</dd></div>
            <div><dt>Circulating supply</dt><dd className="tabular">{fmtBig(m.supply, '')} {c.ticker}</dd></div>
          </dl>
      </div>
    </div>
  );
}
