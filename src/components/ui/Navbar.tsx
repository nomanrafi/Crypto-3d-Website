// Transparent → glass navbar. Currency chip dropdown, markets link, search overlay, bell, CTA.
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { COINS } from '../../data/coins';
import { scrollToCoin, scrollToId } from '../../hooks/useScrollProgress';
import { store, useStore } from '../../store';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { Logo } from './Logo';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'BDT'];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [cur, setCur] = useState('EUR');
  const [open, setOpen] = useState(false);
  const searchOpen = useStore((s) => s.searchOpen);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let prev: boolean | null = null;
    const on = () => {
      const sc = window.scrollY > 24;
      if (sc === prev) return; // perf: only touch React/DOM when the state flips
      prev = sc;
      setScrolled(sc);
      // page-wide flag so hero elements (logo bg, stack button, $76 Billion) can be Bitcoin orange at the top
      document.documentElement.classList.toggle('at-top', !sc);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        store.set({ searchOpen: true });
      }
      if (e.key === 'Escape') {
        store.set({ searchOpen: false });
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => input.current?.focus(), 50);
  }, [searchOpen]);

  const results = COINS.filter((c) => (c.name + c.ticker).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <header className={'nav ' + (scrolled ? 'nav--scrolled' : '')}>
        <div className="nav__inner">
          <div className="nav__left">
            <Logo />
            <nav className="nav__links" aria-label="Main">
              <div className="nav__dd">
                <button className="nav__link nav__link--active" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="listbox">
                  Buy Crypto <span className="chip">{cur}</span>
                  <ChevronDown size={14} className={open ? 'rot' : ''} />
                </button>
                <AnimatePresence>
                  {open && (
                    <motion.ul
                      className="dd glass"
                      role="listbox"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                    >
                      {CURRENCIES.map((c) => (
                        <li key={c}>
                          <button role="option" aria-selected={c === cur} onClick={() => { setCur(c); setOpen(false); }}>
                            {c}
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
              <button className="nav__link" onClick={() => scrollToId('markets')}>Markets</button>
            </nav>
          </div>
          <div className="nav__right">
            <button className="icon-btn" aria-label="Search (Ctrl+K)" onClick={() => store.set({ searchOpen: true })}>
              <Search size={17} />
            </button>
            <button className="icon-btn" aria-label="Notifications, 1 unread">
              <Bell size={17} />
              <span className="dot" />
            </button>
            <Button size="sm" onClick={() => scrollToId('cta')}>Get started</Button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="palette-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => store.set({ searchOpen: false })}
          >
            <motion.div
              className="palette glass"
              role="dialog"
              aria-modal="true"
              aria-label="Search coins"
              initial={{ opacity: 0, y: -14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="palette__input">
                <Search size={18} />
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search coins, e.g. Bitcoin" aria-label="Search coins" />
                <button className="icon-btn icon-btn--sm" aria-label="Close search" onClick={() => store.set({ searchOpen: false })}>
                  <X size={16} />
                </button>
              </div>
              <ul className="palette__list">
                {results.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => {
                        store.set({ searchOpen: false });
                        scrollToCoin(COINS.indexOf(c));
                      }}
                    >
                      <CoinIcon id={c.id} size={30} />
                      <span className="palette__name">{c.name}</span>
                      <span className="muted">{c.ticker}</span>
                    </button>
                  </li>
                ))}
                {!results.length && <li className="muted palette__empty">No coins found</li>}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
