// Session #37 — animated FAQ accordion (one open at a time).
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { SectionHead } from './SectionHead';

const QA = [
  { q: 'How do I start trading on lumoranto?', a: 'Create a free account with your email, verify your identity in a few minutes, deposit with card, bank transfer or crypto, and you are ready to buy your first coin.' },
  { q: 'Are my assets safe?', a: '98% of customer assets are held in offline cold storage with MPC wallets. Every withdrawal goes through real-time risk checks, and accounts are protected by 2FA and passkeys.' },
  { q: 'What are the trading fees?', a: 'Fees start below 0.10% per trade and drop further with volume. There are no hidden spreads, and the exact fee is shown before you confirm.' },
  { q: 'How does staking work?', a: 'Lock supported coins like ETH, SOL or ADA to help secure their networks and earn rewards. Rewards are paid daily and can be auto-compounded. Rates shown on this page are estimates.' },
  { q: 'Can I withdraw at any time?', a: 'Yes. Spot balances can be withdrawn instantly, 24/7. Some staking products have a short unbonding period set by the underlying network.' },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="section faq" aria-labelledby="faq-title">
      <SectionHead eyebrow="FAQ" id="faq-title">Questions, <b>answered</b></SectionHead>
      <div className="faq__list">
        {QA.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={i} className={'faq__item glass ' + (isOpen ? 'is-open' : '')}>
              <button className="faq__q" aria-expanded={isOpen} aria-controls={`faq-a-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                <span>{item.q}</span>
                <span className="faq__icon"><Plus size={18} /></span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div id={`faq-a-${i}`} key="a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} style={{ overflow: 'hidden' }}>
                    <p className="muted faq__a">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
