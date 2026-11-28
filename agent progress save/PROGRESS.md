# PROGRESS

> RULE (from user, chat 2026-11-28): the folder `agent progress save/` holds ONLY agent
> progress/process files (logs, scripts, notes). ALL website code lives OUTSIDE this folder
> (repo root: package.json, src/, public/, ...). Never build website code inside this folder.

## ⚡ QUICK STATE  (read this first; update at EVERY checkpoint)
- Overall: IN PROGRESS
- Current: Step 1 → micro-task 1.1 — inspect GLBs
- Last action: Session #1 setup: tooling in `agent progress save/` (checkpoint/autopush scripts, logs)
- NEXT ACTION: Inspect each GLB in /assets with gltf-transform inspect, record node names/scale/bounds here.
- Project runs?: NO (not created yet)
- Last updated: 2026-11-28 18:45 (Asia/Dhaka) by Session #1

## Task (copied exactly from the user)
The full task text is in `agent progress save/AI_AGENT_INSTRUCTIONS.md`, section 0 (between `<<<` and `>>>`).
Summary: Vite+React+TS+R3F 3D crypto landing page ("Duxica" style, see `assets/reference website.jpg`).
One fixed hand (never moves), 6 coins (BTC, ETH, SOL, BNB, ADA, XRP) swap on scroll on the palm,
per-coin accent theme, Y-only drag rotate, CoinGecko live data w/ fallback, features, markets table, CTA, footer.

## Definition of Done (acceptance checklist from task section 10)
- [ ] Hero matches reference layout, cleaner
- [ ] One hand, never moves
- [ ] 6 coins at the same palm position
- [ ] Scroll swaps BTC→ETH→SOL→BNB→ADA→XRP, reversible
- [ ] Details panel per coin w/ live data + fallback
- [ ] Accent theme transitions smoothly
- [ ] Coin rotates Y only by drag; no zoom/pan; hand never rotated
- [ ] GLBs optimized; loader shown
- [ ] Responsive + reduced motion
- [ ] `npm run build` passes; README with run steps
- [ ] PROGRESS.md updated
- [ ] Small commits, no secrets

## Plan
- [x] Step 0: Agent tooling + plan (in `agent progress save/`)
- [ ] Step 1: Assets
  - [ ] 1.1 Inspect GLBs (nodes, bounds, materials)   ← IN PROGRESS
  - [ ] 1.2 Optimize to public/models/ (gltf-transform, meshopt + webp, resize)
- [ ] Step 2: Project scaffold (Vite React TS, Tailwind, deps), base CSS vars, fonts
- [ ] Step 3: 3D scene: Canvas, Hand, coinAnchor, Coin swap, LightBeam, Particles, Effects, drag-rotate
- [ ] Step 4: Scroll system: Lenis + GSAP ScrollTrigger, active index/progress, theme lerp
- [ ] Step 5: UI: Navbar, Hero, CoinDetails, ProgressRail, Loader, Buttons
- [ ] Step 6: Data: useCoinData (CoinGecko + fallback), sparklines
- [ ] Step 7: Features, MarketsTable, CTA, Footer
- [ ] Step 8: Responsive, reduced motion, a11y, perf
- [ ] Step 9: Build, screenshots (agent progress save/preview/), README, deploy config

## Done so far (details)
- Step 0: created `agent progress save/` {PROGRESS.md, COMMANDS.md, DECISIONS.md, AI_AGENT_INSTRUCTIONS.md (token removed), scripts/checkpoint.sh, scripts/autopush.sh}; root .gitignore.

## Problems / Notes

## Environment setup (run these on a fresh computer)
    # git creds: see AI_AGENT_INSTRUCTIONS.md 2.2 (token only in ~/.git-credentials)
    cd project
    nohup "./agent progress save/scripts/autopush.sh" >/dev/null 2>&1 &
    # (after Step 2) npm install ; npm run dev ; npm run build
    # checkpoint: "./agent progress save/scripts/checkpoint.sh" "wip(x.y): msg"

## External actions (not in code)
- User chat 2026-11-28: gave repo URL + token (token NOT stored); rule about `agent progress save/` folder (see top).

## Session History
- Session #1 (2026-11-28): started NEW TASK, step 0 done.
