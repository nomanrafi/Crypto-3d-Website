// Vertical progress rail on the right edge; active coin highlighted in accent color. Click = scroll to coin.
import { COINS } from '../../data/coins';
import { scrollToCoin } from '../../hooks/useScrollProgress';
import { useStore } from '../../store';

export function ProgressRail() {
  const active = useStore((s) => s.active);
  const fade = useStore((s) => s.stageFade);
  const visible = active >= 0 && fade < 0.5;
  return (
    <nav className={'rail ' + (visible ? 'rail--on' : '')} aria-label="Coin navigation" aria-hidden={!visible}>
      <span className="rail__track" />
      <span className="rail__fill" style={{ transform: `scaleY(${active < 0 ? 0 : (active + 1) / COINS.length})` }} />
      {COINS.map((c, i) => (
        <button
          key={c.id}
          className={'rail__dot ' + (i === active ? 'rail__dot--on' : '')}
          onClick={() => scrollToCoin(i)}
          aria-label={`Go to ${c.name}`}
          aria-current={i === active}
          tabIndex={visible ? 0 : -1}
        >
          <span className="rail__tip">{c.ticker}</span>
        </button>
      ))}
    </nav>
  );
}
