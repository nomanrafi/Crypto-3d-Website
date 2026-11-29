// Section B overlay — details for the active coin. Lines slide/blur out and the next slide/blur in, staggered.
import { AnimatePresence, motion } from 'framer-motion';
import { COINS } from '../../data/coins';
import { fmtBig, fmtUsd, type Market } from '../../hooks/useCoinData';
import { useStore } from '../../store';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';

const ease = [0.22, 1, 0.36, 1] as const;
// Session #52 (user: swap felt slow): no filter:blur at all (repaints every text block each frame),
// fast exit (0.16s, no stagger) and a quick staggered enter, so the new coin's text is fully in
// ~0.6s after the swap instead of ~1.2s (AnimatePresence mode="wait" waits for the exit first).
const line = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.36, delay: 0.02 + i * 0.035, ease } }),
  exit: { opacity: 0, y: -12, transition: { duration: 0.16, ease } },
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
