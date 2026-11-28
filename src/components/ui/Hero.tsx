// Section A — hero. Left text column, (3D stage in the fixed canvas behind), right stats column.
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { COINS } from '../../data/coins';
import { scrollToCoin, scrollToId } from '../../hooks/useScrollProgress';
import { useStore } from '../../store';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { CountUp } from './CountUp';

const ease = [0.22, 1, 0.36, 1] as const;
const up = (d: number) => ({
  initial: { opacity: 0, y: 26, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.9, delay: d, ease },
});

export function Hero() {
  const loaded = useStore((s) => s.loaded);
  const interacted = useStore((s) => s.interacted);
  const go = loaded ? 'animate' : 'initial';
  const anim = (d: number) => {
    const u = up(d);
    return { initial: u.initial, animate: loaded ? u.animate : u.initial, transition: u.transition };
  };

  return (
    <section id="top" className="hero" aria-label="lumoranto — secure crypto trading">
      <div className="hero__left">
        <motion.p className="eyebrow" {...anim(0.5)}>
          <span className="eyebrow__star">✦</span> <span className="eyebrow__line" /> MARKET CRYPTO
        </motion.p>
        <h1 className="headline">
          <motion.span className="headline__line" {...anim(0.6)}><b>The</b> most</motion.span>
          <motion.span className="headline__line" {...anim(0.7)}><b>secure crypto</b></motion.span>
          <motion.span className="headline__line" {...anim(0.8)}>trading <b>center</b></motion.span>
        </h1>
        <motion.p className="hero__sub" {...anim(0.95)}>
          Buy, trade and hold over 600 cryptocurrencies in one place.
        </motion.p>
        <motion.div className="hero__ctas" {...anim(1.05)}>
          <Button variant="secondary" magnetic onClick={() => scrollToId('cta')}>
            Start transactions
          </Button>
          <button className="round-btn" aria-label="Explore coins" onClick={() => scrollToCoin(0)}>
            <Layers size={18} />
          </button>
        </motion.div>
        <motion.div className="supported" {...anim(1.15)}>
          <span className="supported__label">Supported</span>
          <div className="supported__icons">
            {COINS.map((c, i) => (
              <button key={c.id} className="supported__btn" onClick={() => scrollToCoin(i)} aria-label={`Show ${c.name}`}>
                <CoinIcon id={c.id} size={34} plain />
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="hero__right" aria-label="Exchange statistics">
        {[
          { el: <CountUp to={76} prefix="$" suffix=" Billion" start={loaded} />, l: '24h trading volume on the lumoranto exchange' },
          { el: <CountUp to={600} suffix="+" start={loaded} />, l: 'Cryptocurrencies listed' },
          { el: <CountUp to={80} suffix=" million" start={loaded} />, l: 'Registered users who trust lumoranto' },
          { el: <><span>&lt;</span><CountUp to={0.1} decimals={2} suffix="%" start={loaded} /></>, l: 'Lowest transaction fees' },
        ].map((s, i) => (
          <motion.div key={i} className="stat" {...anim(0.8 + i * 0.1)}>
            <div className="stat__value">{s.el}</div>
            <div className="stat__label">{s.l}</div>
          </motion.div>
        ))}
      </div>

      <motion.div className={'drag-hint ' + (interacted ? 'drag-hint--hide' : '')} initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0 }} transition={{ delay: 1.8 }} data-state={go}>
        Drag to rotate <span aria-hidden="true">← →</span>
      </motion.div>

      <motion.button className="scroll-ind" onClick={() => scrollToCoin(0)} {...anim(1.4)} aria-label="Scroll to explore">
        <span>Scroll to explore</span>
        <span className="scroll-ind__line" />
        <ArrowRight size={0} />
      </motion.button>
    </section>
  );
}
