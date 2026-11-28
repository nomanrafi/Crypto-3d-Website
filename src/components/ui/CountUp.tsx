// Number count-up that starts once `start` is true. Keeps prefix/suffix (e.g. "$76 Billion").
import { useEffect, useState } from 'react';
import { reducedMotion } from '../../store';

export function CountUp({ to, decimals = 0, prefix = '', suffix = '', start, duration = 1600 }: {
  to: number; decimals?: number; prefix?: string; suffix?: string; start: boolean; duration?: number;
}) {
  const [v, setV] = useState(reducedMotion ? to : 0);
  useEffect(() => {
    if (!start || reducedMotion) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      setV(to * (1 - Math.pow(1 - t, 4)));
      if (t < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [start, to, duration]);
  return (
    <span className="tabular">
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}
