// Minimal footer with links and socials.
import { AtSign, Globe, Mail, Send } from 'lucide-react';
import { Logo } from './Logo';

const COLS = [
  { t: 'Product', l: ['Buy Crypto', 'Markets', 'Swap', 'Wallet'] },
  { t: 'Company', l: ['About', 'Careers', 'Press', 'Blog'] },
  { t: 'Support', l: ['Help center', 'Fees', 'Security', 'Status'] },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <Logo />
          <p className="muted small">The most secure crypto trading center.</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.t} className="footer__col" aria-label={c.t}>
            <h4>{c.t}</h4>
            {c.l.map((x) => <a key={x} href="#top">{x}</a>)}
          </nav>
        ))}
      </div>
      <div className="footer__bottom">
        <span className="muted small">© {new Date().getFullYear()} lumoranto. Crypto assets are volatile. Not financial advice.</span>
        <div className="footer__socials">
          <a href="#top" aria-label="Community"><Globe size={16} /></a>
          <a href="#top" aria-label="Telegram"><Send size={16} /></a>
          <a href="#top" aria-label="Social"><AtSign size={16} /></a>
          <a href="#top" aria-label="Email"><Mail size={16} /></a>
        </div>
      </div>
    </footer>
  );
}
