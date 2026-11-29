// Page composition: fixed 3D stage behind everything + scrolling HTML sections on top.
import { lazy, Suspense, useEffect } from 'react';
import { CoinDetails } from './components/ui/CoinDetails';
import { CTA } from './components/ui/CTA';
import { FAQ } from './components/ui/FAQ';
import { PortfolioBuilder } from './components/ui/PortfolioBuilder';
import { Ticker } from './components/ui/Ticker';
import { Tools } from './components/ui/Tools';
import { Features } from './components/ui/Features';
import { Footer } from './components/ui/Footer';
import { Hero } from './components/ui/Hero';
import { Loader } from './components/ui/Loader';
import { MarketsTable } from './components/ui/MarketsTable';
import { Navbar } from './components/ui/Navbar';
import { ProgressRail } from './components/ui/ProgressRail';
import { COINS } from './data/coins';
import { useCoinData } from './hooks/useCoinData';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useTheme } from './hooks/useTheme';
import { STEP_VH, live, useStore } from './store';

/**
 * Session #52 perf: only this small wrapper subscribes to `active`. Before, App itself read `active`,
 * so EVERY coin swap re-rendered the whole page (ticker, markets, bubbles, calculators...) on the main
 * thread right while the coin was animating = the "atke atke" swap stutter.
 */
function ShowcaseSticky({ data }: { data: ReturnType<typeof useCoinData> }) {
  const on = useStore((s) => s.active >= 0);
  return (
    <div className={'showcase__sticky ' + (on ? 'is-on' : '')}>
      <CoinDetails data={data} />
    </div>
  );
}

const Scene = lazy(() => import('./components/three/Scene').then((m) => ({ default: m.Scene })));

export default function App() {
  useTheme();
  useScrollProgress();
  const data = useCoinData();

  // pointer for parallax + cursor-follow glow
  useEffect(() => {
    // Perf (2026-11-29): mouse only (touch scrolling fired this constantly) and the glow is moved
    // with a compositor-only transform instead of root CSS vars (which restyled the whole page).
    const glow = document.querySelector<HTMLElement>('.cursor-glow');
    const on = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      live.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (glow) glow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);

  return (
    <>
      <Loader />
      <div className="bg-glow" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />
      <div className="stage" role="img" aria-label="A black 3D hand holding a glowing crypto crystal on a pedestal">
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </div>
      <Navbar />
      <ProgressRail />
      <main className="content">
        <Hero />
        <section
          id="showcase"
          className="showcase"
          style={{ height: `${100 + COINS.length * STEP_VH}vh` }}
          aria-label="Coin showcase"
        >
          <ShowcaseSticky data={data} />
        </section>
        <div className="after">
          <Ticker data={data} />
          <Features />
          <Tools data={data} />
          <MarketsTable data={data} />
          <PortfolioBuilder data={data} />
          <FAQ />
          <CTA />
          <Footer />
        </div>
      </main>
    </>
  );
}
