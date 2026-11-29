// Floating asset bubbles for "Today's top assets". Each coin is a glassy bubble sized by the
// chosen metric. Bubbles drift, collide softly, get pushed by the cursor, can be dragged and
// thrown, and open a detail card on click. Physics runs in one rAF loop writing transforms
// directly (no React re-render per frame) and pauses while the section is off-screen.
import { useEffect, useMemo, useRef, useState } from 'react';
import { COINS } from '../../data/coins';
import { fmtBig, fmtUsd, type Market } from '../../hooks/useCoinData';
import { scrollToCoin } from '../../hooks/useScrollProgress';
import { reducedMotion } from '../../store';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';

export type BubbleMetric = 'cap' | 'change' | 'volume';

type Body = { x: number; y: number; vx: number; vy: number; r: number; tr: number; phase: number; drag: boolean; hover: boolean };

function metricValue(m: Market, metric: BubbleMetric) {
  if (metric === 'cap') return Math.log10(Math.max(m.marketCap, 1));
  if (metric === 'volume') return Math.log10(Math.max(m.volume, 1));
  return Math.abs(m.change24h);
}

export function AssetBubbles({ data, metric }: { data: Record<string, Market>; metric: BubbleMetric }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const elRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const size = useRef({ w: 0, h: 0 });
  const mouse = useRef({ x: -9999, y: -9999, on: false });
  const dragging = useRef<{ i: number; ox: number; oy: number; lx: number; ly: number; lt: number; moved: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [pops, setPops] = useState<{ id: number; x: number; y: number; r: number; c: string }[]>([]);
  const popId = useRef(0);

  // Target radii from the metric (relative to container size).
  const weights = useMemo(() => {
    const vals = COINS.map((c) => metricValue(data[c.id], metric));
    const min = Math.min(...vals), max = Math.max(...vals);
    return vals.map((v) => (max - min < 1e-9 ? 0.6 : (v - min) / (max - min)));
  }, [data, metric]);

  // Big bubbles that always fit: relative sizes from the metric, then scaled so all bubbles
  // together cover ~FILL of the arena area (works for any container size).
  const radiusFor = (wgt: number) => {
    const { w, h } = size.current;
    const rel = (x: number) => 0.55 + 0.45 * Math.sqrt(x);
    const sumSq = weights.reduce((acc, x) => acc + rel(x) ** 2, 0);
    const FILL = w < 640 ? 0.46 : 0.36;
    const k = Math.sqrt((FILL * w * h) / (Math.PI * sumSq));
    return Math.min(rel(wgt) * k, Math.min(w, h) * 0.3);
  };

  // Init + resize.
  useEffect(() => {
    const box = boxRef.current!;
    const measure = () => {
      const r = box.getBoundingClientRect();
      size.current = { w: r.width, h: r.height };
      if (!bodies.current.length) {
        bodies.current = COINS.map((_, i) => {
          const a = (i / COINS.length) * Math.PI * 2;
          return {
            x: r.width / 2 + Math.cos(a) * r.width * 0.28,
            y: r.height / 2 + Math.sin(a) * r.height * 0.28,
            vx: Math.cos(a + 1.6) * 0.6, vy: Math.sin(a + 1.6) * 0.6,
            r: 0, tr: 0, phase: Math.random() * Math.PI * 2, drag: false, hover: false,
          };
        });
      }
      // Session #51: start at the final size (was 50px and grew -> resized/re-laid-out every bubble
      // on every frame of the first load = slow first appearance).
      bodies.current.forEach((b, i) => { b.tr = radiusFor(weights[i]); if (!b.r) b.r = b.tr; });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weights]);

  // Physics loop.
  useEffect(() => {
    let raf = 0, visible = true, last = performance.now();
    // start the loop a bit before the section scrolls in so the first visible frame is already settled
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); loop(); } }, { rootMargin: '400px 0px' });
    const prev: { sz: string; hx: number; hy: number }[] = [];
    io.observe(boxRef.current!);
    const loop = () => {
      cancelAnimationFrame(raf);
      if (!visible) return;
      const now = performance.now();
      const dt = Math.min(2.5, (now - last) / 16.67);
      last = now;
      const { w, h } = size.current;
      const B = bodies.current;
      const t = now * 0.001;
      for (const b of B) {
        b.r += (b.tr * (b.hover || b.drag ? 1.08 : 1) - b.r) * 0.12 * dt;
        if (b.drag) continue;
        if (!reducedMotion) {
          // gentle wandering current
          b.vx += Math.cos(t * 0.5 + b.phase) * 0.03 * dt;
          b.vy += Math.sin(t * 0.43 + b.phase * 1.3) * 0.03 * dt - 0.004 * dt; // slight buoyancy
        }
        // cursor repulsion
        if (mouse.current.on && !dragging.current) {
          const dx = b.x - mouse.current.x, dy = b.y - mouse.current.y;
          const d = Math.hypot(dx, dy), reach = b.r + 90;
          if (d < reach && d > 0.01 && !b.hover) {
            const f = ((reach - d) / reach) * 0.55 * dt;
            b.vx += (dx / d) * f; b.vy += (dy / d) * f;
          }
        }
        // soft pull to center so they don't stick to walls
        b.vx += (w / 2 - b.x) * 0.00004 * dt;
        b.vy += (h / 2 - b.y) * 0.00006 * dt;
        const damp = Math.pow(0.988, dt);
        b.vx *= damp; b.vy *= damp;
        const sp = Math.hypot(b.vx, b.vy), max = 9;
        if (sp > max) { b.vx *= max / sp; b.vy *= max / sp; }
        b.x += b.vx * dt; b.y += b.vy * dt;
        // walls (bounce)
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; }
        if (b.x > w - b.r) { b.x = w - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.8; }
        if (b.y > h - b.r) { b.y = h - b.r; b.vy = -Math.abs(b.vy) * 0.8; }
      }
      // bubble-bubble collisions
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], c = B[j];
        const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + c.r + 6;
        if (d < min) {
          const nx = dx / d, ny = dy / d, over = (min - d);
          const wa = a.drag ? 0 : c.drag ? 1 : 0.5, wc = 1 - wa;
          a.x -= nx * over * wa; a.y -= ny * over * wa;
          c.x += nx * over * wc; c.y += ny * over * wc;
          const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
          if (rv < 0) {
            const imp = -rv * 0.9;
            if (!a.drag) { a.vx -= nx * imp * wa * 2; a.vy -= ny * imp * wa * 2; }
            if (!c.drag) { c.vx += nx * imp * wc * 2; c.vy += ny * imp * wc * 2; }
          }
        }
      }
      B.forEach((b, i) => {
        const el = elRefs.current[i];
        if (!el) return;
        const wob = reducedMotion ? 0 : Math.sin(t * 1.6 + b.phase) * (b.hover ? 0.045 : 0.03);
        const bob = reducedMotion ? 0 : Math.sin(t * 1.1 + b.phase * 2) * 4;
        // highlight + tilt follow the cursor
        let hx = 32, hy = 28, rx = 0, ry = 0;
        if (mouse.current.on) {
          const dx = mouse.current.x - b.x, dy = mouse.current.y - b.y, d = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, d / (b.r * 3));
          hx = 50 + (dx / d) * 22 * k; hy = 50 + (dy / d) * 22 * k;
          if (b.hover || b.drag) { rx = (-dy / b.r) * 14; ry = (dx / b.r) * 14; }
        }
        // Session #51 perf: the element's layout size is the TARGET radius (changes only on resize /
        // metric switch); hover growth is a GPU scale in the transform. CSS vars are written only when
        // they change (each write repaints the bubble's gradients).
        const pv = prev[i] || (prev[i] = { sz: '', hx: -1, hy: -1 });
        const base = b.tr || b.r;
        const sz = (base * 2).toFixed(0) + 'px';
        if (pv.sz !== sz) { pv.sz = sz; el.style.width = el.style.height = sz; el.style.setProperty('--fs', (base / 60).toFixed(3)); }
        const k = b.r / base;
        el.style.transform = `translate3d(${(b.x - base).toFixed(1)}px, ${(b.y - base + bob).toFixed(1)}px, 0) perspective(600px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(${(k * (1 + wob)).toFixed(3)}, ${(k * (1 - wob)).toFixed(3)})`;
        const hxr = Math.round(hx), hyr = Math.round(hy);
        if (hxr !== pv.hx || hyr !== pv.hy) {
          pv.hx = hxr; pv.hy = hyr;
          el.style.setProperty('--hx', hxr + '%');
          el.style.setProperty('--hy', hyr + '%');
        }
      });
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = boxRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onBoxMove = (e: React.PointerEvent) => {
    const p = local(e);
    mouse.current = { ...p, on: true };
    const dr = dragging.current;
    if (dr) {
      const b = bodies.current[dr.i];
      const now = performance.now(), dtm = Math.max(1, now - dr.lt) / 16.67;
      b.vx = (p.x - dr.lx) / dtm; b.vy = (p.y - dr.ly) / dtm;
      dr.moved += Math.abs(p.x - dr.lx) + Math.abs(p.y - dr.ly);
      dr.lx = p.x; dr.ly = p.y; dr.lt = now;
      b.x = p.x - dr.ox; b.y = p.y - dr.oy;
    }
  };

  const onDown = (i: number) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const p = local(e), b = bodies.current[i];
    b.drag = true;
    dragging.current = { i, ox: p.x - b.x, oy: p.y - b.y, lx: p.x, ly: p.y, lt: performance.now(), moved: 0 };
    boxRef.current!.setPointerCapture(e.pointerId);
  };

  const onUp = () => {
    const dr = dragging.current;
    if (!dr) return;
    bodies.current[dr.i].drag = false;
    dragging.current = null;
    if (dr.moved < 6) {
      setSelected((s) => (s === dr.i ? null : dr.i));
      const b = bodies.current[dr.i], id = ++popId.current;
      setPops((p) => [...p, { id, x: b.x, y: b.y, r: b.r, c: COINS[dr.i].color }]);
      setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 900);
      // nudge neighbours away like a shockwave
      bodies.current.forEach((o, j) => {
        if (j === dr.i) return;
        const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / (b.r * 4)) * 6;
        o.vx += (dx / d) * f; o.vy += (dy / d) * f;
      });
    }
  };

  const sel = selected !== null ? COINS[selected] : null;
  const sm = sel ? data[sel.id] : null;

  return (
    <div
      className="bubbles glass"
      ref={boxRef}
      onPointerMove={onBoxMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={() => { mouse.current.on = false; }}
    >
      <div className="bubbles__hint muted small">Drag, throw or tap a bubble</div>
      <div className="bubbles__fizz" aria-hidden="true">
        {Array.from({ length: 18 }, (_, k) => (
          <i key={k} style={{ left: `${(k * 53) % 100}%`, '--d': `${6 + (k % 5) * 2}s`, '--dl': `${-(k * 0.9)}s`, '--s': `${4 + (k % 4) * 3}px` } as React.CSSProperties} />
        ))}
      </div>
      {pops.map((p) => (
        <span key={p.id} className="bubble-pop" aria-hidden="true" style={{ left: p.x, top: p.y, '--r': `${p.r}px`, '--c': p.c } as React.CSSProperties}>
          {Array.from({ length: 10 }, (_, k) => <i key={k} style={{ '--a': `${k * 36}deg` } as React.CSSProperties} />)}
        </span>
      ))}
      {COINS.map((c, i) => {
        const m = data[c.id];
        const up = m.change24h >= 0;
        return (
          <button
            key={c.id}
            ref={(el) => { elRefs.current[i] = el; }}
            className={'bubble ' + (up ? 'is-up' : 'is-down') + (selected === i ? ' is-selected' : '')}
            style={{ '--c': c.color } as React.CSSProperties}
            onPointerDown={onDown(i)}
            onPointerEnter={() => { bodies.current[i] && (bodies.current[i].hover = true); }}
            onPointerLeave={() => { bodies.current[i] && (bodies.current[i].hover = false); }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected((s) => (s === i ? null : i)); } }}
            aria-label={`${c.name}: ${fmtUsd(m.price)}, ${up ? 'up' : 'down'} ${Math.abs(m.change24h).toFixed(2)}% in 24h. Show details`}
            aria-pressed={selected === i}
          >
            <span className="bubble__inner">
              <span className="bubble__icon"><CoinIcon id={c.id} size={30} /></span>
              <span className="bubble__ticker">{c.ticker}</span>
              <span className="bubble__val tabular">
                {metric === 'cap' ? fmtBig(m.marketCap) : metric === 'volume' ? fmtBig(m.volume) : (up ? '+' : '−') + Math.abs(m.change24h).toFixed(2) + '%'}
              </span>
              {metric !== 'change' && (
                <span className={'bubble__chg tabular ' + (up ? 'change--up' : 'change--down')}>
                  {up ? '▲' : '▼'} {Math.abs(m.change24h).toFixed(2)}%
                </span>
              )}
            </span>
          </button>
        );
      })}

      {sel && sm && (
        <div className="bubble-card glass" style={{ '--c': sel.color } as React.CSSProperties} role="dialog" aria-label={`${sel.name} details`}>
          <button className="bubble-card__x" onClick={() => setSelected(null)} aria-label="Close details">×</button>
          <div className="bubble-card__head">
            <CoinIcon id={sel.id} size={40} />
            <div>
              <div className="bubble-card__name">{sel.name} <span className="muted small">{sel.ticker}</span></div>
              <div className="bubble-card__price tabular">
                {fmtUsd(sm.price)}{' '}
                <span className={sm.change24h >= 0 ? 'change--up' : 'change--down'}>
                  {sm.change24h >= 0 ? '+' : '−'}{Math.abs(sm.change24h).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
          <Sparkline data={sm.sparkline} width={260} height={56} />
          <dl className="bubble-card__stats">
            <div><dt className="muted small">Market cap</dt><dd className="tabular">{fmtBig(sm.marketCap)}</dd></div>
            <div><dt className="muted small">Volume 24h</dt><dd className="tabular">{fmtBig(sm.volume)}</dd></div>
          </dl>
          <div className="bubble-card__actions">
            <Button size="sm" onClick={() => scrollToCoin(selected!)}>View in 3D</Button>
            <Button size="sm" variant="ghost">Trade</Button>
          </div>
        </div>
      )}
    </div>
  );
}
