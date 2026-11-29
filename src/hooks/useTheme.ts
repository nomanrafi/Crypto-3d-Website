// Smoothly lerps the accent theme (CSS variables + a shared THREE.Color) toward the active coin.
import { useEffect } from 'react';
import { Color } from 'three';
import { COINS, HERO_ACCENT } from '../data/coins';
import { live, lowEnd, store } from '../store';

/** Shared accent colors read by the 3D scene every frame. */
export const themeColor = new Color(HERO_ACCENT);
export const themeColor2 = new Color(HERO_ACCENT);

function targetFor(active: number): [string, string] {
  if (active < 0) return [HERO_ACCENT, HERO_ACCENT];
  const c = COINS[active];
  return [c.color, c.color2 ?? c.color];
}

/** Tone saturation down (~65%) so it feels premium, not neon. */
const toneCache = new Map<string, Color>();
function tone(hex: string) {
  const hit = toneCache.get(hex);
  if (hit) return hit;
  const c = new Color(hex);
  toneCache.set(hex, c);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(hsl.s, 0.68), hsl.l);
  return c;
}

export function useTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const t1 = new Color();
    const t2 = new Color();
    let raf = 0;
    let last = performance.now();
    let lastKey = '';
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const [a, b] = targetFor(store.get().active);
      t1.copy(tone(a));
      t2.copy(tone(b));
      const k = 1 - Math.exp(-dt * 4.5);
      themeColor.lerp(t1, k);
      themeColor2.lerp(t2, k);
      let r = Math.round(themeColor.r * 255), g = Math.round(themeColor.g * 255), bl = Math.round(themeColor.b * 255);
      let r2 = Math.round(themeColor2.r * 255), g2 = Math.round(themeColor2.g * 255), b2 = Math.round(themeColor2.b * 255);
      // Perf (2026-11-29): only touch the root CSS vars when the rounded colour actually changes.
      // Writing them every frame forced a full-document style recalc 60x/s (very slow on mobile).
      let key = `${r},${g},${bl},${r2},${g2},${b2}`;
      // Session #53: root CSS var writes restyle the WHOLE page (big page = 10-40ms on phones). Never write
      // them while a coin swap animation is running (that main-thread work made the swap stutter).
      // Phones: after the swap, write the FINAL colour once (1 restyle; CSS transitions smooth it)
      // instead of ~8 throttled lerp steps. Desktop keeps the smooth lerp, but only after the swap.
      const swapping = now < live.swapUntil || now - live.swapAt < 450;
      let write = false;
      if (!swapping && key !== lastKey) {
        if (!lowEnd) write = true;
        else {
          const ta = tone(a), tb = tone(b);
          r = Math.round(ta.r * 255); g = Math.round(ta.g * 255); bl = Math.round(ta.b * 255);
          r2 = Math.round(tb.r * 255); g2 = Math.round(tb.g * 255); b2 = Math.round(tb.b * 255);
          const tkey = `${r},${g},${bl},${r2},${g2},${b2}`;
          if (tkey !== lastKey) write = true;
          key = tkey;
        }
      }
      if (write) {
        lastKey = key;
        root.style.setProperty('--accent', `rgb(${r} ${g} ${bl})`);
        root.style.setProperty('--accent-2', `rgb(${r2} ${g2} ${b2})`);
        root.style.setProperty('--accent-soft', `rgb(${r} ${g} ${bl} / 0.14)`);
        root.style.setProperty('--glow', `rgb(${r} ${g} ${bl} / 0.32)`);
        root.style.setProperty('--glow-2', `rgb(${r2} ${g2} ${b2} / 0.22)`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
}
