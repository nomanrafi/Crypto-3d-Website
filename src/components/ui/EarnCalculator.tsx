// Session #37 — staking rewards calculator: pick coin, amount, duration, compounding.
// Reactive SVG growth chart with hover/touch tooltip. APYs are illustrative.
import { useMemo, useRef, useState } from 'react';
import { COINS } from '../../data/coins';
import { fmtUsd } from '../../hooks/useCoinData';
import { useTween } from '../../hooks/useTween';
import { CoinIcon } from './CoinIcon';

const APY: Record<string, number> = { btc: 2.1, eth: 3.8, sol: 7.2, bnb: 4.5, ada: 3.4, xrp: 2.6 };
const DAYS = [30, 90, 180, 365, 730];
const W = 520, H = 170;

export function EarnCalculator() {
  const [coin, setCoin] = useState('sol');
  const [usd, setUsd] = useState(5000);
  const [days, setDays] = useState(365);
  const [compound, setCompound] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const c = COINS.find((x) => x.id === coin)!;
  const apy = APY[coin];

  const series = useMemo(() => {
    const r = apy / 100;
    return Array.from({ length: 61 }, (_, i) => {
      const d = (days * i) / 60;
      return compound ? usd * Math.pow(1 + r / 365, d) : usd * (1 + (r * d) / 365);
    });
  }, [apy, usd, days, compound]);

  const final = series[series.length - 1];
  const reward = useTween(final - usd, 500);
  const total = useTween(final, 500);
  const min = usd, max = Math.max(final, usd * 1.0001);
  const pts = series.map((v, i) => [(i / 60) * W, H - 8 - ((v - min) / (max - min)) * (H - 24)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');

  const onMove = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    setHover(Math.max(0, Math.min(60, Math.round(((e.clientX - r.left) / r.width) * 60))));
  };
  const hp = hover != null ? pts[hover] : null;

  return (
    <div className="tool glass" aria-labelledby="earn-title" style={{ ['--tool-c' as string]: c.color }}>
      <div className="tool__head">
        <h3 id="earn-title">Staking rewards</h3>
        <span className="earn__apy tabular">{apy.toFixed(1)}% APY</span>
      </div>
      <div className="coin-chips" role="radiogroup" aria-label="Coin">
        {COINS.map((x) => (
          <button key={x.id} role="radio" aria-checked={x.id === coin} className={'coin-chip ' + (x.id === coin ? 'is-on' : '')} onClick={() => setCoin(x.id)} style={{ ['--chip-c' as string]: x.color }}>
            <CoinIcon id={x.id} size={22} /> {x.ticker}
          </button>
        ))}
      </div>
      <label className="range">
        <span className="range__top"><span className="muted small">Amount</span><b className="tabular">{fmtUsd(usd)}</b></span>
        <input type="range" min={100} max={50000} step={100} value={usd} onChange={(e) => setUsd(+e.target.value)}
          style={{ ['--p' as string]: `${((usd - 100) / 49900) * 100}%` }} />
      </label>
      <div className="earn__opts">
        <div className="chips">
          {DAYS.map((d) => (
            <button key={d} className={'chip ' + (d === days ? 'is-on' : '')} onClick={() => setDays(d)}>{d >= 365 ? `${d / 365}y` : `${d}d`}</button>
          ))}
        </div>
        <button className={'switch ' + (compound ? 'is-on' : '')} role="switch" aria-checked={compound} onClick={() => setCompound(!compound)}>
          <i /> Auto-compound
        </button>
      </div>
      <div className="earn__chart">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onPointerMove={onMove} onPointerLeave={() => setHover(null)} aria-hidden="true">
          <defs>
            <linearGradient id="earn-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={c.color} stopOpacity="0.35" />
              <stop offset="1" stopColor={c.color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${W} ${H} L0 ${H} Z`} fill="url(#earn-fill)" />
          <path d={line} fill="none" stroke={c.color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          {hp && <line x1={hp[0]} x2={hp[0]} y1={0} y2={H} stroke="rgb(255 255 255 / 0.25)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />}
        </svg>
        {hp && hover != null && (
          <div className="earn__tip tabular" style={{ left: `${(hover / 60) * 100}%`, top: `${(hp[1] / H) * 100}%` }}>
            Day {Math.round((days * hover) / 60)} · {fmtUsd(series[hover])}
          </div>
        )}
      </div>
      <div className="earn__result">
        <div><span className="muted small">Estimated rewards</span><b className="tabular change--up">+{fmtUsd(reward)}</b></div>
        <div><span className="muted small">Total balance</span><b className="tabular">{fmtUsd(total)}</b></div>
      </div>
    </div>
  );
}
