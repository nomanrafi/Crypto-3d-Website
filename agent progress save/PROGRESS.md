# PROGRESS

> RULE (from user, chat 2026-11-28): the folder `agent progress save/` holds ONLY agent
> progress/process files (logs, scripts, notes). ALL website code lives OUTSIDE this folder
> (repo root: package.json, src/, public/, ...). Never build website code inside this folder.

## ⚡ QUICK STATE  (read this first; update at EVERY checkpoint)
- Overall: DONE (Session #41: Today's top assets bubbles made bigger + more interactive)
- Current: Mobile QA done. Session #17 fixed broken sticky showcase (body overflow-x hidden→clip, src/styles/globals.css line 35). preview/12-mobile-coin0.png: hand top, panel below, no overlap.
- Last action: Session #43 mobile perf (see Session #43 at bottom).
- NEXT ACTION: (Session #61 done) waiting for user phone feedback on coin swap speed (see Session #61 at bottom).
- Project runs?: YES (build passes 2026-11-28); visual QA done for all 6 coins (Session #14)
- Last updated: 2026-11-29 (Asia/Dhaka) by Session #42.

## Task (copied exactly from the user)
The full task text is in `agent progress save/AI_AGENT_INSTRUCTIONS.md`, section 0 (between `<<<` and `>>>`).
Summary: Vite+React+TS+R3F 3D crypto landing page ("Duxica" style, see `assets/reference website.jpg`).
One fixed hand (never moves), 6 coins (BTC, ETH, SOL, BNB, ADA, XRP) swap on scroll on the palm,
per-coin accent theme, Y-only drag rotate, CoinGecko live data w/ fallback, features, markets table, CTA, footer.

## Definition of Done (acceptance checklist from task section 10)
- [x] Hero matches reference layout, cleaner
- [x] One hand, never moves
- [x] 6 coins at the same palm position
- [x] Scroll swaps BTC→ETH→SOL→BNB→ADA→XRP, reversible
- [x] Details panel per coin w/ live data + fallback
- [x] Accent theme transitions smoothly
- [x] Coin rotates Y only by drag; no zoom/pan; hand never rotated
- [x] GLBs optimized; loader shown
- [x] Responsive + reduced motion
- [x] `npm run build` passes; README with run steps
- [x] PROGRESS.md updated
- [x] Small commits, no secrets

## Plan
- [x] Step 0: Agent tooling + plan (in `agent progress save/`)
- [x] Step 1: Assets
  - [x] 1.1 Inspect GLBs (nodes, bounds, materials) → scripts/logs/inspect.log, bounds.log
  - [x] 1.2 Optimize to public/models/ (gltf-transform, meshopt + webp, resize)
- [x] Step 2: Project scaffold (Vite React TS, Tailwind, deps), base CSS vars, fonts
- [x] Step 3: 3D scene: Canvas, Hand, coinAnchor, Coin swap, LightBeam, Particles, Effects, drag-rotate
- [x] Step 4: Scroll system: Lenis + GSAP ScrollTrigger, active index/progress, theme lerp
- [x] Step 5: UI: Navbar, Hero, CoinDetails, ProgressRail, Loader, Buttons
- [x] Step 6: Data: useCoinData (CoinGecko + fallback), sparklines
- [x] Step 7: Features, MarketsTable, CTA, Footer
- [x] Step 8: Responsive, reduced motion, a11y, perf
- [x] Step 9: Build, screenshots (agent progress save/preview/), README, deploy config

## Done so far (details)
- Step 0: created `agent progress save/` {PROGRESS.md, COMMANDS.md, DECISIONS.md, AI_AGENT_INSTRUCTIONS.md (token removed), scripts/checkpoint.sh, scripts/autopush.sh}; root .gitignore.

## Model facts (optimized, public/models)
- Coins: base at y=0, height 3.4–4.2, width ~3.2–3.5, centered-ish in x/z → normalize by height in Coin.tsx.
- Hand: centered at origin, size 0.58 x 0.98 x 0.82, single mesh (188k tris after simplify 4%), 2K webp textures.
- Regenerate: `npm run optimize:models` (scripts/optimize-models.mjs).

## Problems / Notes
- Session #1 was stopped by a usage limit right after model optimization (auto-push saved models).

## Environment setup (run these on a fresh computer)
    # git creds: see AI_AGENT_INSTRUCTIONS.md 2.2 (token only in ~/.git-credentials)
    cd project
    nohup "./agent progress save/scripts/autopush.sh" >/dev/null 2>&1 &
    npm install ; npm run dev ; npm run build
    # checkpoint: "./agent progress save/scripts/checkpoint.sh" "wip(x.y): msg"

## External actions (not in code)
- User chat 2026-11-28: gave repo URL + token (token NOT stored); rule about `agent progress save/` folder (see top).

## Session History
- Session #1 (2026-11-28): started NEW TASK, steps 0–1 done, deps installed.
- Session #2 (2026-11-28): resumed at step 2 (scaffold). Wrote store/data/hooks + three/{Hand,Coin,CoinStage,layout}.tsx (auto-pushed); stopped by usage limit before App.tsx/styles/Scene/beam/particles/effects were pushed.
- Session #3 (2026-11-28): resumed at step 2/3. Wrote three/{Scene,LightBeam,Particles,Effects}.tsx, then stopped by usage limit.
- Session #4 (2026-11-28): resumed at step 2/3; writing App.tsx, globals.css, scroll hook, ui/*.
- Session #5 (2026-11-28): resumed; missing App.tsx, globals.css, ui/{Features,MarketsTable,CTA,Footer}.
- Session #6 (2026-11-28): resumed; all source files present (sessions #4/#5 pushed them). Verifying build.
- Session #7 (2026-11-28): resumed at step 9 visual QA. Coin was hidden behind thumb → moving ANCHOR forward (layout.ts z 0.45→0.8).
- Session #8 (2026-11-28): resumed at step 9 visual QA. Findings: coin too big & covers hand, hand shows back/side not palm, hand cut at bottom → tuning layout.ts (HAND rotation/position, ANCHOR coinHeight).
- Session #9 (2026-11-28): resumed at step 9 visual QA (hand pose + coin size tuning). Session #8 local work after 13:52 was lost.
- Session #10 (2026-11-28): resumed at step 9 visual QA (hand pose / coin placement via scripts/tune.mjs). Session #9 stopped by usage policy while rendering variants; no new code from #9.
- Session #11 (2026-11-28): resumed at step 9 visual QA. #10 stopped by usage policy while rendering variants (parallel then sequential). Plan: render ONE small shot at a time, low timeouts.
- Session #12 (2026-11-28): resumed at step 9. #11 stopped by usage policy during full-page screenshots. Fixing dark coin materials.
- Session #13 (2026-11-28): resumed at step 9 (README, base path, reduced motion, DoD). #12 stopped by usage policy while checking README/base path.
- Session #14 (2026-11-28): resumed after DONE; npm install + build OK. Doing per-coin QA screenshots BNB/ADA/XRP (ONLY_COIN=3/4/5, one at a time). Result: BNB/ADA/XRP all OK (preview/05,06,07). Console warnings THREE.Clock + iridescenceThicknessRange come from dependencies (R3F / three GLTFLoader), not src/ — no fix needed.
- Session #15 (2026-11-28): resumed after DONE. Checking build + mobile/tablet responsive QA (no mobile screenshot existed).
  #15 findings (mobile 390px): navbar "Get started" overflows, hand too big / overlaps text, drag hint cut off. Stopped by usage policy while reading responsive code.
- Session #16 (2026-11-28): resumed; fixing those 3 mobile issues.
- Session #17 (2026-11-28): resumed. #16 fixed navbar/hand size/drag hint (preview/11,12 OK for hero). New finding: on mobile coin sections the details panel overlaps the hand → moving panel to bottom on mobile. Root cause: session #16 added html{overflow-x:clip} so body{overflow-x:hidden} stopped propagating to the viewport → body became a scroll container → position:sticky broke. Fixed with body overflow-x:clip. Build OK, scrollWidth 390.
- (old #3 note) Missing files: src/App.tsx, src/styles/globals.css, three/{Scene,LightBeam,Particles,Effects}.tsx, all ui/*.

## How to use the result
See README.md: `npm install && npm run dev`; `npm run build` → dist/ (base './', works on GitHub Pages / Vercel).

## Session #18 (2026-11-28)
- DONE: Removed the thin vertical "light streak" planes (7 meshes) from `src/components/three/Particles.tsx` per user request (they looked like long stray lines in the hero/showcase). Round sparkle points are kept. Build passes (`npm run build`).

## Session #19 (2026-11-28)
- DONE: Hand now FLOATS (user request: "3d hand ta floating korbe"). `src/components/three/Hand.tsx` useFrame: slow sine bob (±0.07), small x sway, tiny z/x tilt; fades in after intro; disabled for reduced-motion/still mode. Constants in `src/components/three/layout.ts` → `FLOAT` (URL overrides ?famp=&fsway=&ftilt=). Coin floats with the hand (coinAnchor is a child). Build passes.

## Session #20 (2026-11-28)
- User request (chat, Bangla): keep the neon light line on the 3D hand's wrist visible.
- Cause: the neon cracks are painted into the hand's base-colour texture only (no emissive in the GLB); Hand.tsx tints the material grey (#5a5c63), which darkened them.
- DONE: generated `public/models/hand_glow.webp` (2048px emissive mask: only the saturated/bright neon pixels of the original 4K colour texture, 18 KB). Hand.tsx loads it via useTexture as emissiveMap (flipY=false, sRGB, intensity 2.2) so the wrist neon + other cracks glow and catch the bloom. Path constant HAND_GLOW in src/data/coins.ts.
- Verified: `npm run build` OK; screenshot preview/02-coin0.png shows the glowing wrist line.

## Session #21 (2026-11-28)
- Added full-wrist neon band shader in `src/components/three/Hand.tsx` (addWristNeon, WRIST constants). Stopped by usage policy after push (commit 1c3888b).

## Session #22 (2026-11-28)
- User request (chat, Bangla): wrist band glowed too much / spilled far outside the wrist; glow must stay ONLY on that wrist part (all around).
- DONE (`src/components/three/Hand.tsx`, WRIST + addWristNeon, cache key v2): halfWidth 0.13→0.045, coreWidth 0.018→0.012, band falloff cubed, band intensity 1.6→0.9, core 3.0→1.3 (less bloom smear). Bloom settings in Effects.tsx unchanged.
- Verified: `npm run build` OK; before/after crop in `agent progress save/preview/wrist-neon-v1-vs-v2.png` (top = old, bottom = new).
- NEXT: none, unless user wants the band thinner/brighter (tune WRIST.halfWidth / intensities).

- fix(24): removed navbar black/glass bar on scroll (nav--scrolled now transparent, buttons kept); renamed brand Duxica -> lumoranto across site (index.html, README, Logo, Hero, Features, Footer, cache key).

## Session #26 (2026-11-28)
- User request (chat, Bangla): coins bigger, floating a bit ABOVE the hand (raise coins), and XRP looked too small.
- DONE: `layout.ts` ANCHOR ay 0.1→0.5, coinHeight 1.35→1.75, coinMaxWidth 1.7→2.2; new `COIN_FLOAT` (amp 0.06, speed 1.6; ?cfamp=&cfspd=) → coin bobs on its own above the palm (CoinStage.tsx, off for reduced-motion/still). `coins.ts` XRP model.scale 1→1.3 (its flat slab pedestal made it look small).
- Verified: build OK; preview/02-coin0.png + 07-coin5.png.

## Session #28 (2026-11-28)
- User request (chat, Bangla): replace the logo mark next to "lumoranto" with a "target" style icon (rounded square + white outer ring + white center dot, like the user's reference image); the square must keep changing colour per coin.
- DONE: `src/components/ui/Logo.tsx` new SVG (ring r7.6 stroke 3.4 + dot r2.7, transparent gaps so the per-coin `--accent`/`--accent-2` gradient shows through); `.logo__mark` radius 8px. `public/favicon.svg` updated to the same mark (static blue #0A84FF). Build OK.

## Session #29 (2026-11-28)
- User request (chat, Bangla): loading animation "glitches", not smooth.
- Cause: drei useProgress jumps/goes backwards; Loader did setState every frame and restarted its rAF loop on each progress change; JS-driven bar froze while the main thread parsed GLBs.
- DONE: `src/components/ui/Loader.tsx` monotonic progress, one persistent rAF loop writing directly to DOM refs (exp. easing, slow creep to 90%), 600ms hold at 100%. New compositor-only CSS motion in globals.css (`.loader__core/__glow/__orbit`, bar shimmer `i`), reduced-motion respected. Build OK.

- feat(31): progress rail lowered to `top: calc(50% + 20px)` (centre of .showcase__sticky content box) so it is vertically centred with the price card (measured: card centre 346px = rail centre 346px @1280x652). Mobile keeps top:50%.

## Session #32 (2026-11-28)
- User request (chat, Bangla): put ONE shared background behind the two nav links "Buy Crypto [EUR]" + "Markets", same colour (per-coin `--accent`, changes like "Get started") and same pill corners as "Get started".
- DONE: `.nav__links` in `src/styles/globals.css` is now a 40px-high pill (radius 999px, `background: var(--accent)`, same glow box-shadow as `.btn--primary`); links white/600, active underline white, EUR chip translucent white. Mobile still hides `.nav__links`. Build OK, screenshot verified.

## Session #33 (2026-11-28)
- User request (chat, Bangla): pill behind "Buy Crypto" + "Markets" must be PURPLE at first (top of page), then change colour when scrolling down.
- DONE: `src/styles/globals.css` — `.nav:not(.nav--scrolled) .nav__links` = solid purple #7c3aed (solid so it transitions smoothly) + purple glow; once `nav--scrolled` (scrollY > 24, Navbar.tsx) it falls back to `var(--accent)` (per-coin colour). 0.6s transition.
- Session #34: navbar "Get started" button gets the same rule — `.nav:not(.nav--scrolled) .nav__right .btn--primary` = #7c3aed + purple glow at top; per-coin --accent after scroll (0.6s transition). Other .btn--primary buttons unchanged.
- Session #35: logo mark bg, hero stack (Layers) `.round-btn`, and "$76 Billion" (`.stat:first-child .stat__value`) are purple at top. Mechanism: Navbar.tsx toggles `html.at-top` (scrollY <= 24); rules at the end of globals.css. After scroll they follow per-coin --accent.
- Session #36: user switched the "at top" colour from purple to Bitcoin orange/yellow: all at-top rules (nav pill, Get started, logo mark, stack round-btn) now #F7931A + glow rgb(247 147 26/0.7); "$76 Billion" text #F9A825.

## Session #37 (2026-11-29)
- User request (chat, Bangla): "nicher section a aro kichu reactive interactive feature section add koro" = add more reactive/interactive feature sections in the lower part of the page (after the showcase).
- Plan (new files in src/components/ui/, wired in src/App.tsx inside `.after`, styles appended to src/styles/globals.css under "Session #37"):
  - [x] 37.1 Ticker.tsx — infinite live-price marquee (pause on hover, click → scrollToCoin)
  - [x] 37.2 Converter.tsx — crypto/USD converter (amount, from/to, swap button, % chips)
  - [x] 37.3 EarnCalculator.tsx — staking rewards calculator (coin chips, amount slider, duration, SVG growth chart w/ hover tooltip)
  - [x] 37.4 PortfolioBuilder.tsx — allocation sliders + animated donut + blended 7d performance
  - [x] 37.5 FAQ.tsx — accordion
  - [x] 37.6 build + screenshot QA (Session #39; fixed converter select showing 'BTC —' → ticker + ChevronDown, src/components/ui/Converter.tsx)
- Session #38 (2026-11-29): resumed at 37.6; wrote CSS for Ticker/Converter/EarnCalculator/PortfolioBuilder/FAQ; npm run build OK.
- Session #39 (2026-11-29): resumed at 37.6 (screenshot QA of lower sections).

## Session #43 (2026-11-29) — mobile scroll/load performance
- User request (chat, Bangla): "Mobile version a website ta prochur slow, scroll korar time a ato poriman slow hoy. Fast jeno load hoy."
- Session #42b (stopped by usage policy) had auto-pushed: 30fps mobile render cap, no Lenis on touch, no backdrop-filter on touch, theme vars only on change, hand_mobile.glb (61k tris, 1K tex) created but NOT wired.
- #43 DONE: HAND_GLB uses hand_mobile.glb when lowEnd (src/data/coins.ts); coin clearcoat off on lowEnd; Navbar scroll handler only acts on flip; mobile CSS: cursor-glow hidden, lighter bubble shadows, `.after > * { content-visibility:auto }`, no glow box-shadows. Build OK.
- NEXT: check bundle size (index 548KB) / lazy-load lower sections; mobile screenshot QA.

## Session #45 (2026-11-29) — resume mobile perf + sharpness
- User (chat, Bangla): mobile still very slow on scroll, wants fast load + sharp (not blurry "480p") rendering. Session #44 stopped by usage policy while "adding lazy coins, scroll-pause and sharper DPR" (its cropped canvas/DPR2/MSAA commit 09f8f15 was pushed).
- Plan: 45.1 lazy-load coins (BTC first, others in background) · 45.2 no filter:blur framer animations on lowEnd · 45.3 sharper mobile textures/DPR · 45.4 build + perf probe.

## Session #46 (2026-11-29) — resume mobile perf + sharpness (45.4 onward)
- User repeated the same request (mobile slow on scroll, blurry ~480p look). Session #45 stopped by usage policy after commit 85101a0 (45.1-45.3). Resuming at 45.4: build + perf probe, then fix remaining blur/jank.

## Session #47 (2026-11-29) — resume mobile perf + sharpness
- User repeated request (mobile slow on scroll, blurry ~480p). #46 stopped by usage policy after auto-push 23898c1 (always-transparent coin mats + compileAsync).
- Plan: 47.1 phones: freeze 3D render while finger-scrolling (0 fps, only swap anims render), 47.2 hand_mobile with 2K textures + anisotropy (sharp), DPR floor 2 on phones, 47.3 build + push.

## Session #48 (2026-11-29) — mobile perf + sharpness (user repeated request)
- ROOT CAUSE FOUND: Vercel build (lumoranto.vercel.app) was FAILING since Session #46 (Coin.tsx redeclared `scene`), so NONE of the mobile perf/sharpness fixes from #44-#47 were live — the user still saw the old blurry/slow site.
- [x] 48.1 fix Coin.tsx build error (rootScene). Build OK.
- Session #49: confirmed Vercel deploy of 65aaa54 = success (fixes #44-#48 now live).
- [x] 48.2 phones: 0 fps render while finger-scrolling (only coin swap anims render), fixed DPR min(2.25, device) (no adaptive drop on phones), texture anisotropy x8 (Scene.tsx onCreated)
- [x] 48.3 build OK + pushed. NEXT: wait for user feedback on real phone.

## Session #50 (2026-11-29) — coin swap feels slow/stuttery + bubbles slow on first load
- User (chat, Bangla): while scrolling, coins convert slowly and "atke atke" (stutter), not fast. Crypto bubbles are slow the first time they load. Session #49b was stopped by usage policy before pushing anything (its "speed up coin swap / optimize bubbles" work was lost).
- Root causes found:
  - Phones: FrameloopControl skips rendering while the finger scrolls unless `live.swapAt` is recent, but swapAt was only set INSIDE useFrame (CoinStage) -> never updated while frozen -> swap anim only ran after the finger stopped (stop-go stutter). Also swaps were capped at 30fps and DURATION was 0.9s.
  - Bubbles: radius started at 50 and grew -> width/height (layout) changed every frame; --hx/--hy CSS vars written every frame -> full repaint of every bubble each frame; backdrop-filter on moving bubbles; content-visibility:auto deferred all paint until first view (mobile).
- Plan: 50.1 swapAt from store subscription + full-rate render during swaps + faster swap (0.55s) · 50.2 bubbles: fixed size + scale transform, write CSS vars only on change, no backdrop blur, start loop 400px early, no content-visibility on markets · 50.3 build + push.

## Session #51 (2026-11-29) — resume Session #50 plan (swap speed + bubbles first load)
- User repeated request (Bangla): coin swap slow/stutters on scroll; bubbles slow on first load. #50 stopped by usage policy before pushing code. Doing 50.1 → 50.2 → 50.3 now, pushing after each.
- [x] 51.1 (pushed b29ef9c): DURATION 0.55s; swapAt set from store subscription in FrameloopControl (Scene.tsx); phones render at full rate for 750ms after a swap even while finger-scrolling; all coin GLBs preloaded right after load, lazy mount every ~120-200ms.
- [x] 51.2 bubbles (AssetBubbles.tsx + globals.css): start at final radius (no 50px grow), layout size = target radius, hover = transform scale, --hx/--hy written only on change, IO rootMargin 400px, no backdrop-filter on bubbles/.bubbles, markets section exempt from content-visibility.
- [x] 51.3 tsc + `npm run build` OK. NEXT: wait for user phone feedback.

## Session #52 (2026-11-29) — coin swap still slow/stutters on scroll
- User (chat, Bangla): first do a small task + push; then: while scrolling, coin conversion is still slow and "atke atke" (stutters), not fast — same as before even after Session #51 fixes.
- Plan: 52.1 read Scene/CoinStage/Coin/useScrollProgress, find remaining cause · 52.2 fix · 52.3 build + push.

## Session #53 (2026-11-29) — resume #52 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix: coin conversion while scrolling is slow, "atke atke", not fast — same as before. Session #52 pushed f3dc352 (wip 52.2) then was stopped by usage policy during headless test.
- Plan: 53.1 re-read swap pipeline (useScrollProgress → store → CoinStage/Coin/Scene) · 53.2 fix remaining cause · 53.3 build + push.
- Root cause (53.1): CoinStage advanced the swap with `p += clampedDt/dur` (dt clamped to 50ms). On phones frames are dropped/late while the finger scrolls, so the swap crawled in steps and could outlast the 750ms "render while swapping" window -> frozen mid-swap. Also useTheme wrote root CSS vars (whole-page restyle) ~8x/s DURING the swap on phones.
- [x] 53.2 (code): CoinStage swap is now wall-clock based (from[]/swapStart, performance.now), 0.4s; sets new `live.swapUntil` (store.ts). Scene.tsx FrameloopControl renders full rate while `t < live.swapUntil`. useTheme.ts: no CSS var writes during a swap; phones write the final colour once after it (desktop lerps after it).

## Session #54 (2026-11-29) — resume #53 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (slow, "atke atke"). #53 pushed d0f3482 (wall-clock swap) then was stopped by usage policy. Plan: 54.1 re-read pipeline · 54.2 fix · 54.3 build + push.
- ROOT CAUSE (54.1): Scene.tsx FrameloopControl froze phone rendering (0 fps) while the finger scrolled and only rendered during the 0.4s swap (added #45/#48). Scene went freeze->move->freeze = the "atke atke" stutter (complaints began right after #48).
- [x] 54.2 Scene.tsx: phones render at a steady 60fps (no scroll pause, no 30/15fps tiers); MOBILE_DPR cap 2.25 -> 2. TODO(agent): verify build (54.3).

## Session #55 (2026-11-29) — resume #54 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). #54 pushed 8b9f6f3 (phones steady 60fps) then stopped while fixing a TS build error. Plan: 55.1 build check · 55.2 fix swap perf · 55.3 build + push.
- 55.1 FOUND: Vercel deploys of d0f3482 (#53) and 8b9f6f3 (#54) FAILED (TS2322 in CoinStage.tsx: prog/from refs inferred as (0|1)[]). So the user never saw #53/#54 fixes. Fixed with useRef<number[]>; `npm run build` passes. ALWAYS run `npm run build` before pushing.

## Session #56 (2026-11-29) — resume #55 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). Plan: 56.1 re-read swap pipeline · 56.2 fix · 56.3 build + push.

## Session #57 (2026-11-30) — resume #56 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). #56 was stopped by usage policy during a headless smoke test; its local work (details panel "no wait for exit", theme writes only when scroll idle) was NOT pushed (lost). Plan: 57.1 re-read pipeline · 57.2 fix · 57.3 build + push.

## Session #58 (2026-11-30) — resume #57 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). #57 stopped by usage policy while inspecting model triangle/texture counts (nothing pushed). Plan: 58.1 read pipeline · 58.2 fix · 58.3 build + push. Keep headless tests SHORT.

## Session #59 (2026-11-30) — resume #58 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). #58 stopped by usage policy (nothing pushed beyond resume note). Plan: 59.1 read pipeline · 59.2 fix · 59.3 build + push. No long headless tests.
- 59.1 ROOT CAUSE (UX, not GPU): each coin needed a FULL 100vh of scroll and NOTHING in the sticky showcase moved between swaps, so on a phone the screen looked frozen while the finger scrolled, then jumped (= "slow convert", "atke atke"). 8 sessions of render-perf tweaks could not fix that.
- [x] 59.2 (code): `STEP_VH = 55` in src/store.ts (scroll per coin 100vh -> 55vh; App.tsx showcase height + coinScrollY use it). `live.scrollStep` (continuous, set in useScrollProgress onUpdate) drives a smoothed scroll-linked Y spin in CoinStage.tsx (coin turns with every scroll move). TODO(agent): 59.3 `npm ci && npm run build`, then push.

## Session #60 (2026-11-30) — resume #59 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). #59 pushed 98e5ee4 (55vh/coin + scroll spin) but its build (59.3) was never verified. Plan: 60.1 build check · 60.2 read pipeline + fix · 60.3 build + push.

## Session #61 (2026-11-30) — resume #60 (coin swap still slow/stutters on scroll)
- User (chat, Bangla): first small task + push; then fix coin conversion on scroll (still slow, "atke atke"). #60 stopped by usage policy during a perf probe (nothing pushed). Plan: 61.1 build check · 61.2 read swap code + fix · 61.3 build + push. NO headless perf probes (they keep getting sessions stopped).
- 61.1 build OK on fresh `npm ci` (#59 code compiles).
- [x] 61.2a globals.css: removed backdrop-filter blur over the live WebGL canvas (showcase panel + all touch devices). The blurred price card sat on top of a canvas redrawn at 60fps -> GPU re-blurred it every frame = dropped frames during swaps.
- [x] 61.2b CoinDetails.tsx: framer-motion AnimatePresence mode="wait" -> CSS `.fx-in` keyframe (compositor-only, no exit wait). Old version in archive/CoinDetails.session60.tsx. CoinStage DURATION 0.4 -> 0.3s.
- [x] 61.2c Scene.tsx: phones with DPR>=2 render without MSAA (antialias false).
- 61.3 `npm run build` passes, pushed. NEXT: wait for user feedback from a real phone. If still slow, next suspects: hand_mobile.glb tri count / MeshPhysical clearcoat on coins, MOBILE_DPR 2 -> 1.75.
