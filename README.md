# lumoranto — Interactive 3D Crypto Landing Page

A scroll-driven 3D crypto landing page built with **Vite + React + TypeScript**, **three.js / React Three Fiber**, GSAP ScrollTrigger, Lenis and Tailwind CSS.

One black 3D hand stays fixed in the center. As you scroll, six crystal coins swap on its palm in order **BTC → ETH → SOL → BNB → ADA → XRP**. The details panel and the accent color change to match each coin.

## Features
- Fixed 3D stage: one hand that never moves, and one active coin on a shared `coinAnchor`
- Scroll-driven coin swaps that also reverse when you scroll up (scale, fade, spin, sparkle burst)
- Drag the coin to rotate it left or right (Y axis only), with inertia and auto-rotate after 2 s idle. There is no zoom or pan.
- Accent theme for each coin (CSS variables and light colors blend smoothly)
- Live prices from the CoinGecko `/coins/markets` API (refreshed every 60 s), with a static fallback
- Hero section with count-up stats, a coin details panel, a progress rail (click or use ArrowUp/ArrowDown), feature cards, a markets table, a CTA and a footer
- Loader with progress %, responsive layout (desktop, tablet, mobile), and `prefers-reduced-motion` support

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve the production build
```

## Deploy
`vite.config.ts` uses `base: './'`, so you can upload `dist/` to **GitHub Pages** (any sub-path) or import the repo on **Vercel** / **Netlify**. Use build command `npm run build` and output folder `dist`.

## 3D models
- Original files: `assets/` (untouched)
- Optimized files: `public/models/` (Meshopt + WebP; hand ≈1.4 MB, each coin ≤0.5 MB)
- To regenerate them: `npm run optimize:models` (`scripts/optimize-models.mjs`)

## Project structure
```
src/components/three   Scene, Hand, CoinStage, Coin, LightBeam, Particles, Effects, layout.ts (pose/anchor tuning)
src/components/ui      Navbar, Hero, CoinDetails, ProgressRail, Features, MarketsTable, CTA, Footer, Loader, Button ...
src/data/coins.ts      coin config (names, colors, models, CoinGecko ids, fallback data)
src/hooks              useScrollProgress, useCoinData, useTheme
src/styles/globals.css theme variables
agent progress save/   agent logs only (PROGRESS / COMMANDS / DECISIONS, screenshots)
```

## Interactive sections (Session #37)
Below the coin showcase: live price ticker (click a coin to jump to it), instant converter, staking rewards calculator, portfolio builder (sliders + donut + 7-day backtest), and an FAQ accordion. Files: `src/components/ui/{Ticker,Tools,Converter,EarnCalculator,PortfolioBuilder,FAQ}.tsx`.
