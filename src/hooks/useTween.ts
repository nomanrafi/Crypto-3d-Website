// Smoothly tweens a number towards `target` (ease-out). Used by the interactive lower sections.
import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../store';

export function useTween(target: number, duration = 600) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  const cur = useRef(target);
  useEffect(() => {
    if (reducedMotion || !Number.isFinite(target)) { cur.current = target; setV(target); return; }
    from.current = cur.current;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      cur.current = from.current + (target - from.current) * e;
      setV(cur.current);
      if (t < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}
