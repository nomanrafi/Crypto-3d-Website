// Section C — glassmorphism feature cards with subtle pointer tilt + accent border glow.
import { motion } from 'framer-motion';
import { Headphones, Percent, ShieldCheck, Zap } from 'lucide-react';
import { useRef } from 'react';
import { reducedMotion } from '../../store';

const FEATURES = [
  { icon: ShieldCheck, title: 'Bank-grade security', text: 'Cold storage for 98% of assets, MPC wallets and real-time risk monitoring.' },
  { icon: Percent, title: 'Low fees', text: 'Trade from under 0.10% with transparent pricing and no hidden spreads.' },
  { icon: Zap, title: 'Instant swaps', text: 'Swap between 600+ assets in one tap with deep liquidity and fast settlement.' },
  { icon: Headphones, title: '24/7 support', text: 'Real people, around the clock, in 20+ languages — whenever you need us.' },
];

function Card({ f, i }: { f: (typeof FEATURES)[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    if (reducedMotion || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    ref.current.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty('--my', `${(y + 0.5) * 100}%`);
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ''; };
  const Icon = f.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div ref={ref} className="feature glass" onMouseMove={onMove} onMouseLeave={onLeave}>
        <span className="feature__icon"><Icon size={20} /></span>
        <h3>{f.title}</h3>
        <p className="muted">{f.text}</p>
      </div>
    </motion.div>
  );
}

export function Features() {
  return (
    <section id="features" className="section features" aria-labelledby="features-title">
      <div className="section__head">
        <p className="eyebrow"><span className="eyebrow__star">✦</span> <span className="eyebrow__line" /> WHY LUMORANTO</p>
        <h2 id="features-title" className="section__title">Built for <b>serious</b> traders</h2>
      </div>
      <div className="features__grid">
        {FEATURES.map((f, i) => <Card key={f.title} f={f} i={i} />)}
      </div>
    </section>
  );
}
