// Session #37 — portfolio builder: allocation sliders → animated donut + blended 7d performance
// (built from each coin's live/fallback 7d sparkline) + projected value of the investment.
import { Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COINS } from '../../data/coins';
import { fmtUsd, type Market } from '../../hooks/useCoinData';
import { useTween } from '../../hooks/useTween';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';
import { SectionHead } from './SectionHead';

const PRESETS: Record<string, number[]> = {
  Balanced: [1, 1, 1, 1, 1, 1],
  'BTC maxi': [8, 1, 0, 0, 0, 1],
  'Blue chips': [5, 3, 1, 1, 0, 0],
  'Alt season': [1, 1, 4, 2, 3, 3],
};
const R = 70, CIRC = 2 * Math.PI * R;

export function PortfolioBuilder({ data }: { data: Record<string, Market> }) {
  const [w, setW] = useState<number[]>(PRESETS['Blue chips']);
  const [preset, setPreset] = useState('Blue chips');
  const [invest, setInvest] = useState(1000);
  const [hot, setHot] = useState<number | null>(null);
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const pct = w.map((v) => v / sum);

  const change24 = pct.reduce((a, p, i) => a + p * data[COINS[i].id].change24h, 0);
  const blended = useMemo(() => {
    const n = Math.min(...COINS.map((c) => data[c.id].sparkline.length));
    return Array.from({ length: n }, (_, k) =>
      COINS.reduce((a, c, i) => {
        const s = data[c.id].sparkline;
        return a + pct[i] * (s[k] / s[0]);
      }, 0),
    );
  }, [data, pct.join(',')]);
  const perf7 = (blended[blended.length - 1] - 1) * 100;
  const tChange = useTween(change24, 500);
  const tValue = useTween(invest * (1 + perf7 / 100), 500);

  let acc = 0;
  const segs = pct.map((p, i) => {
    const s = { i, len: p * CIRC, off: -acc * CIRC };
    acc += p;
    return s;
  });

  const set = (i: number, v: number) => { setPreset(''); setW((old) => old.map((x, j) => (j === i ? v : x))); };
  const shuffle = () => { setPreset(''); setW(COINS.map(() => Math.round(Math.random() * 10))); };
  const focus = hot != null ? COINS[hot] : null;

  return (
    <section id="portfolio" className="section portfolio" aria-labelledby="portfolio-title">
      <SectionHead eyebrow="PORTFOLIO LAB" id="portfolio-title" sub="Drag the sliders to build a basket — see the mix, the 24h move and how it would have performed over the last 7 days.">
        Build your <b>dream portfolio</b>
      </SectionHead>
      <div className="portfolio__grid">
        <div className="tool glass">
          <div className="tool__head">
            <div className="chips">
              {Object.keys(PRESETS).map((k) => (
                <button key={k} className={'chip ' + (preset === k ? 'is-on' : '')} onClick={() => { setPreset(k); setW(PRESETS[k]); }}>{k}</button>
              ))}
            </div>
            <button className="icon-chip" onClick={shuffle} aria-label="Random mix"><Shuffle size={16} /></button>
          </div>
          <div className="alloc">
            {COINS.map((c, i) => (
              <label key={c.id} className={'alloc__row ' + (hot === i ? 'is-hot' : '')} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} style={{ ['--chip-c' as string]: c.color }}>
                <CoinIcon id={c.id} size={28} />
                <span className="alloc__name">{c.ticker}</span>
                <input type="range" min={0} max={10} step={1} value={w[i]} onChange={(e) => set(i, +e.target.value)} aria-label={`${c.name} weight`}
                  style={{ ['--p' as string]: `${w[i] * 10}%` }} />
                <b className="alloc__pct tabular">{(pct[i] * 100).toFixed(0)}%</b>
              </label>
            ))}
          </div>
        </div>
        <div className="tool glass portfolio__viz">
          <div className="donut">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(255 255 255 / 0.06)" strokeWidth="22" />
              {segs.map((s) => (
                <circle key={s.i} cx="100" cy="100" r={R} fill="none" stroke={COINS[s.i].color}
                  strokeWidth={hot === s.i ? 28 : 22}
                  strokeDasharray={`${Math.max(0, s.len - (s.len > 2 ? 2 : 0))} ${CIRC}`} strokeDashoffset={s.off}
                  transform="rotate(-90 100 100)" className="donut__seg"
                  style={{ opacity: hot == null || hot === s.i ? 1 : 0.35 }}
                  onMouseEnter={() => setHot(s.i)} onMouseLeave={() => setHot(null)} />
              ))}
            </svg>
            <div className="donut__center">
              {focus ? (
                <><CoinIcon id={focus.id} size={30} /><b className="tabular">{(pct[hot!] * 100).toFixed(1)}%</b><span className="muted small">{focus.name}</span></>
              ) : (
                <><span className="muted small">24h change</span><b className={'tabular ' + (tChange >= 0 ? 'change--up' : 'change--down')}>{tChange >= 0 ? '+' : '−'}{Math.abs(tChange).toFixed(2)}%</b></>
              )}
            </div>
          </div>
          <div className="portfolio__perf">
            <label className="range">
              <span className="range__top"><span className="muted small">If you invested</span><b className="tabular">{fmtUsd(invest)}</b></span>
              <input type="range" min={100} max={20000} step={100} value={invest} onChange={(e) => setInvest(+e.target.value)}
                style={{ ['--p' as string]: `${((invest - 100) / 19900) * 100}%` }} />
            </label>
            <div className="perf__row">
              <div>
                <span className="muted small">Value after 7 days</span>
                <b className="tabular perf__value">{fmtUsd(tValue)}</b>
                <span className={'tabular small ' + (perf7 >= 0 ? 'change--up' : 'change--down')}>{perf7 >= 0 ? '+' : '−'}{Math.abs(perf7).toFixed(2)}% · 7d</span>
              </div>
              <Sparkline data={blended} width={170} height={56} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
