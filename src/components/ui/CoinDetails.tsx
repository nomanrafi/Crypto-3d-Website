// Section B overlay — details for the active coin. Lines slide/blur out and the next slide/blur in, staggered.
import { AnimatePresence, motion } from 'framer-motion';
import { COINS } from '../../data/coins';
import { fmtBig, fmtUsd, type Market } from '../../hooks/useCoinData';
import { lowEnd, useStore } from '../../store';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';

const ease = [0.22, 1, 0.36, 1] as const;
// Perf (Session #45): animating CSS filter:blur on ~8 text blocks during a coin swap (which happens
// mid-scroll) repaints them every frame -> scroll jank on phones. Phones get opacity/translate only.
const B = (px: number) => (lowEnd ? {} : { filter: `blur(${px}px)` });
const line = {
  hidden: { opacity: 0, y: 22, ...B(6) },
  show: (i: number) => ({ opacity: 1, y: 0, ...B(0), transition: { duration: 0.6, delay: 0.12 + i * 0.06, ease } }),
  exit: (i: number) => ({ opacity: 0, y: -18, ...B(6), transition: { duration: 0.32, delay: i * 0.025, ease } }),
};

export function CoinDetails({ data }: { data: Record<string, Market> }) {
  const active = useStore((s) => s.active);
  const i = Math.max(0, active);
  const c = COINS[i];
  const m = data[c.id];
  const up = m.change24h >= 0;
  const P = (k: number) => ({ variants: line, custom: k, initial: 'hidden', animate: 'show', exit: 'exit' } as const);

  return (
    <div className="details" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={c.id + '-l'} className="details__left">
          <motion.div className="details__index" {...P(0)}>
            <span className="accent">{String(i + 1).padStart(2, '0')}</span> / {String(COINS.length).padStart(2, '0')}
          </motion.div>
          <motion.div className="details__title" {...P(1)}>
            <CoinIcon id={c.id} size={46} />
            <h2>
              {c.name} <span className="muted">{c.ticker}</span>
            </h2>
          </motion.div>
          <motion.p className="details__desc" {...P(2)}>{c.description}</motion.p>
          <motion.div className="details__ctas" {...P(3)}>
            <Button magnetic>Buy {c.ticker}</Button>
            <Button variant="ghost">View chart</Button>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div key={c.id + '-r'} className="details__right glass">
          <motion.div className="details__price-label muted" {...P(0)}>
            Price {m.live ? <span className="live">● Live</span> : <span className="muted">(cached)</span>}
          </motion.div>
          <motion.div className="details__price" {...P(1)}>
            <span className="tabular">{fmtUsd(m.price)}</span>
            <span className={'change ' + (up ? 'change--up' : 'change--down')}>
              {up ? '▲' : '▼'} {Math.abs(m.change24h).toFixed(2)}%
            </span>
          </motion.div>
          <motion.div className="details__spark" {...P(2)}>
            <Sparkline data={m.sparkline} width={260} height={64} />
            <span className="muted small">7d</span>
          </motion.div>
          <motion.dl className="details__stats" {...P(3)}>
            <div><dt>Market cap</dt><dd className="tabular">{fmtBig(m.marketCap)}</dd></div>
            <div><dt>24h volume</dt><dd className="tabular">{fmtBig(m.volume)}</dd></div>
            <div><dt>Circulating supply</dt><dd className="tabular">{fmtBig(m.supply, '')} {c.ticker}</dd></div>
          </motion.dl>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
