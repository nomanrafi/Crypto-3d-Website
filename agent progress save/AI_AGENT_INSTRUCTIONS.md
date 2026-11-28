==========================================================================================
  AI AGENT INSTRUCTIONS — ULTRA VERSION
  Checkpoint, GitHub Backup & Handoff Protocol (for software projects)
==========================================================================================

READ THIS WHOLE FILE BEFORE DOING ANYTHING.

You (the AI agent) can be stopped at ANY moment because of a usage, message, or time limit.
You will NOT get a warning. A different agent, on a different computer, in a different
workspace, with ZERO memory of this chat, will continue your work.

That means:
  1. Your only memory is the GitHub repo.
  2. Work that is not pushed counts as lost.
  3. You push after every MEANINGFUL micro-task, not only after big steps.
  4. Pushing costs tool calls and credits too. Push often enough to be safe, but not so
     often that pushing becomes the work. The notes in PROGRESS.md matter more than
     the number of pushes.

Mindset: "If I'm stopped right now, can a stranger open PROGRESS.md and continue within
a few minutes?" If the answer is no, update the notes and push now.


==========================================================================================
  0. FILL-IN SECTION  (the USER edits ONLY this section)
==========================================================================================

REPO_URL     : https://github.com/nomanrafi/Crypto-3d-Website
GITHUB_TOKEN : <TOKEN>
BRANCH       : main
MODE         : NEW TASK          (NEW TASK  or  RESUME)

TASK (only for NEW TASK; be as detailed as possible):
<<<
=====================================================================
 PROMPT: Build an interactive 3D crypto landing page ("Duxica"-style)
=====================================================================

ROLE
You are a senior creative front-end engineer specializing in Three.js /
React Three Fiber, scroll-driven animation, and premium minimalist UI.
Build a production-quality, highly interactive 3D crypto website inside
the GitHub repository below.

REPOSITORY
- Repo: https://github.com/nomanrafi/Crypto-3d-Website
- Access to the repo will be provided to you. Never hardcode, print,
  or commit any access token. Use a .env/.gitignore if secrets are needed.

---------------------------------------------------------------------
1. ASSETS ALREADY IN THE REPO  (folder: /assets)
---------------------------------------------------------------------
Use these exact files. Do not rename or delete the originals.

  3D crypto objects (6 total, all "crystal on pedestal" style):
  1. assets/bitcoin_crystal_pedestal.glb    (~2.6 MB)  -> Bitcoin (BTC)
  2. assets/ethereum_crystal_pedestal.glb   (~0.46 MB) -> Ethereum (ETH)
  3. assets/solana_crystal_pedestal.glb     (~2.2 MB)  -> Solana (SOL)
  4. assets/bnb_crystal_pedestal.glb        (~2.15 MB) -> BNB
  5. assets/cardano_crystal_pedestal.glb    (~2.4 MB)  -> Cardano (ADA)
  6. assets/xrp_crystal_pedestal.glb        (~0.96 MB) -> XRP

  Hand model:
  - assets/black_hand_3d_model.glb          (~31.8 MB, MUST be optimized)

  Design reference image:
  - assets/reference website.jpg
    (Open and study this image carefully. It shows the hero section:
     dark UI, logo "Duxica" top-left, nav "Buy Crypto [EUR] v / Markets",
     search + notification icons + blue "Get started" button top-right,
     left column "MARKET CRYPTO" eyebrow + big headline "The most secure
     crypto trading center" + subtitle + "Start transactions" pill button
     + round icon button + "Supported" coin icons, CENTER a black 3D hand
     holding a glowing crypto crystal on a cube pedestal with a soft
     vertical spotlight beam behind it, RIGHT column of stats
     "$76 Billion / 600+ / 80 million / <0.10%".)

  Also present: folder "agent progress save/". Use it to keep a short
  PROGRESS.md log (what's done, what's next, decisions) after each major
  step so work can be resumed by another agent session.

ASSET OPTIMIZATION (required)
- Compress all GLBs with gltf-transform (or gltfpack): Draco or
  Meshopt geometry compression + WebP/KTX2 textures, resize textures to
  max 2048px (hand) / 1024px (coins) where quality allows.
- Target: hand < 5 MB, each coin < 1 MB if possible.
- Save optimized copies to /public/models/ (keep originals in /assets).
- Configure DRACOLoader / MeshoptDecoder accordingly.
- Inspect each GLB first (node names, scale, pivot/origin, materials) and
  normalize scale + center so all 6 coins fit the SAME bounding size.

---------------------------------------------------------------------
2. TECH STACK
---------------------------------------------------------------------
- Vite + React + TypeScript
- three, @react-three/fiber, @react-three/drei
  (useGLTF, Environment, ContactShadows, Float optional, Preload, useProgress)
- @react-three/postprocessing (subtle Bloom, light Vignette; optional
  Chromatic Aberration very low)
- GSAP + ScrollTrigger (scroll-driven timeline), Lenis for smooth scroll
- Tailwind CSS (or CSS modules) with CSS variables for theming
- Framer Motion for UI text/panel transitions
- Font: "Manrope" or "Sora" / "Inter" (similar geometric sans as reference)
- Icons: lucide-react; coin logos as inline SVG
- Deploy-ready build (works on GitHub Pages / Vercel; set Vite `base`
  correctly if using GitHub Pages).

---------------------------------------------------------------------
3. CORE CONCEPT (MOST IMPORTANT)
---------------------------------------------------------------------
A single fixed (sticky) full-viewport 3D canvas sits in the center.
It contains ONE hand and ONE active crypto object at a time.
As the user scrolls down, the crypto object changes one after another
through all 6 coins, while the details panel and the page color theme
change to match the active coin.

3.1 THE HAND  (never changes)
- Only ONE hand model, loaded once.
- Position, scale, rotation and pose must match the reference image:
  hand rises from the bottom-center of the viewport, palm up/slightly
  turned, fingers on the right side, wrist with the dark ring band
  at the bottom edge, the hand occupying roughly the center 30-35% width.
- The hand NEVER moves, swaps, or changes position when coins change.
  It stays exactly in the same place for the whole scroll experience.
  (Only allowed: extremely subtle idle "breathing" bob of 1-2px, optional.)
- Hand material stays dark/matte (charcoal rubber look). It may receive
  a subtle rim light tinted with the active coin color.

3.2 THE CRYPTO OBJECTS  (6, swap on scroll)
- All 6 coins sit at the EXACT same anchor position: resting on the
  hand's palm exactly like the crystal-on-cube in the reference image.
  Create one empty "coinAnchor" group parented in hand space; every coin
  is placed in that anchor with normalized scale so the pedestal sits on
  the palm and the crystal floats above, same as the image.
- Only one coin is visible at a time. Preload all 6 at startup.
- Order: BTC -> ETH -> SOL -> BNB -> ADA -> XRP.
- Transition between coins (driven by scroll progress, reversible when
  scrolling up):
  * outgoing coin: scale 1 -> 0.6, fade/dissolve out, slight Y-spin,
    small upward drift + light bloom flash
  * incoming coin: scale 0.6 -> 1, fade in, spin settles to front,
    small particle sparkle burst around the anchor
  * duration feel ~0.8-1.0s, ease "power3.inOut"; no popping/jumping.
  * Optional nicer variant: shader dissolve / glass refraction wipe.

3.3 ROTATION RULES  (strict)
- User can drag (mouse / touch) to rotate the ACTIVE coin ONLY around
  the vertical Y-axis (left/right).
- NO up/down (X-axis) rotation, NO zoom, NO pan. Clamp everything else.
- Implement custom pointer drag (not free OrbitControls), or OrbitControls
  with minPolarAngle = maxPolarAngle = fixed, enableZoom=false,
  enablePan=false, and rotate only the coin, NOT the hand or camera.
- Add inertia/damping on release, then slow auto-rotate (~0.2 rad/s)
  resumes after 2s idle.
- Cursor: "grab"/"grabbing" when hovering the coin. Small hint chip:
  "Drag to rotate  <- ->" that fades after first interaction.
- Hand never rotates.

---------------------------------------------------------------------
4. SCROLL STRUCTURE
---------------------------------------------------------------------
Section A - HERO (matches reference image, improved)
- Layout exactly like reference: left text column, center 3D hand+coin,
  right stats column. Navbar on top.
- Left: eyebrow "✦ — MARKET CRYPTO", headline with mixed weights
  "The most / secure crypto / trading center" (bold + light words like
  the image), subtitle "Buy, trade and hold over 600 cryptocurrencies
  in one place", primary pill "Start transactions" + round accent icon
  button, "Supported" row with small circular coin icons.
- Right: stats with count-up animation on load:
  $76 Billion (24h trading volume), 600+ (Cryptocurrencies listed),
  80 million (Registered users), <0.10% (Lowest transaction fees).
- Scroll indicator at bottom ("Scroll to explore" + animated line).

Section B - COIN SHOWCASE (pinned, scroll-driven, 6 steps)
- Pin the 3D stage for ~6 x 100vh of scroll (one step per coin).
- Left/right columns crossfade into a DETAILS PANEL for the active coin
  (text slides/blurs out and the next slides/blurs in, staggered lines).
- Details per coin:
  * coin logo + name + ticker  (e.g. "Bitcoin  BTC")
  * index "01 / 06"
  * short 1-2 line description
  * live price + 24h change (green/red) + small sparkline chart
  * market cap, 24h volume, circulating supply
  * "Buy BTC" primary button + "View chart" ghost button
- Live data: fetch from CoinGecko public API
  (/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,
  binancecoin,cardano,ripple&sparkline=true). Cache, refresh every 60s,
  graceful fallback to static mock values if the request fails.
- Vertical progress rail on the right edge: 6 dots/coin icons, active
  one highlighted in coin color; clicking a dot smooth-scrolls to that
  coin.
- Keyboard: ArrowUp/ArrowDown also navigate coins.

Section C - FEATURES (after showcase; 3D stage can shrink/fade or stay)
- 3-4 glassmorphism cards: Security, Low fees, Instant swaps, 24/7
  support. Hover: subtle tilt + border glow in current accent color.

Section D - MARKETS TABLE
- Clean table of the 6 coins (price, 24h %, market cap, mini sparkline,
  "Trade" button). Row hover highlight.

Section E - CTA + FOOTER
- Big minimal CTA "Start trading in minutes" + email input + button.
- Minimal footer with links and socials.

---------------------------------------------------------------------
5. DYNAMIC COLOR THEME PER COIN  (smooth, minimal)
---------------------------------------------------------------------
Base stays dark (#07080B to #0D0F14). Only the ACCENT + ambient glow
change per coin. Interpolate smoothly with scroll (lerp CSS variables
--accent, --accent-soft, --glow and the Three.js light colors).

  Hero (default): accent #4F7BFF (soft royal blue, like reference)
  BTC : #F7931A  (warm amber)
  ETH : #8C8CFF  (soft indigo/violet)
  SOL : #14F195 -> #9945FF  (mint/purple gradient, toned down)
  BNB : #F3BA2F  (soft gold)
  ADA : #3468D1  (calm blue)
  XRP : #A8B3C7  (cool silver/steel)

Affected elements: background radial glow behind the hand, the vertical
spotlight beam (as in reference), primary buttons, active nav underline,
progress rail, stat highlights, small floating particles, rim light on
the hand, bloom tint. Keep saturation low (~60-70%) so it feels premium
and minimal, not neon.

---------------------------------------------------------------------
6. 3D SCENE / LIGHTING DETAILS
---------------------------------------------------------------------
- Camera: perspective, fixed, fov ~35, framing like reference.
- Lights: dim ambient, key spotlight from top (narrow beam visible as a
  soft volumetric gradient plane behind the hand), accent-colored rim
  light from behind, Environment (city/studio HDRI, low intensity) for
  crystal reflections.
- Coin crystals: keep their glass/emissive look; boost with
  MeshPhysicalMaterial (transmission/iridescence) only if originals
  look flat.
- Subtle floating sparkle particles + a few small light streaks around
  the coin (as in the reference image), tinted with accent color.
- Mouse parallax: very slight camera/scene shift (max 2-3 deg) on
  pointer move - but hand/coin positions relative to each other never
  change.
- ContactShadows not needed under hand; keep background clean.

---------------------------------------------------------------------
7. UI / DESIGN SYSTEM (better than reference)
---------------------------------------------------------------------
- Smooth, minimalist, premium. Lots of negative space.
- Buttons: pill radius 999px; primary = solid accent with soft glow
  shadow and gentle hover lift (translateY -2px) + shine sweep; secondary
  = white pill (like "Start transactions") ; ghost = 1px border
  rgba(255,255,255,0.12) with glass blur. Focus-visible rings.
- Glass panels: background rgba(255,255,255,0.03), backdrop-blur 16px,
  border rgba(255,255,255,0.08), radius 20-24px.
- Typography: headline 64-80px desktop (clamp), mixed 700/300 weights;
  body 15-17px, muted text rgba(255,255,255,0.55).
- Navbar: transparent -> glass on scroll; "EUR" currency chip dropdown,
  notification bell with dot, search opens command-palette-like overlay.
- Micro-interactions: magnetic primary button, cursor-follow soft glow,
  text reveal (split lines) on section enter, number count-ups.
- Custom loading screen: logo + progress % (useProgress) until all
  GLBs loaded; then hero intro animation (hand rises in, coin drops onto
  palm with a soft light flash).

---------------------------------------------------------------------
8. RESPONSIVE + PERFORMANCE + A11Y
---------------------------------------------------------------------
- Desktop: 3-column layout as reference.
- Tablet: hand centered, details panel below/overlay on sides narrower.
- Mobile: 3D stage on top ~55vh, details card below; touch-drag rotates
  coin horizontally only; vertical swipe must still scroll the page
  (use touch-action: pan-y on canvas, detect horizontal drags only).
- Performance: dpr [1, 1.75], lazy postprocessing on low-end devices,
  frameloop pause when canvas offscreen, target 60fps desktop.
- prefers-reduced-motion: disable auto-rotate, particles, and use simple
  fades for coin swaps.
- Semantic HTML, alt text, aria-labels on icon buttons, good contrast.

---------------------------------------------------------------------
9. SUGGESTED FILE STRUCTURE
---------------------------------------------------------------------
/assets                (original files - untouched)
/public/models         (optimized glb files)
/src
  /components/three    Scene.tsx, Hand.tsx, CoinStage.tsx, Coin.tsx,
                       Particles.tsx, LightBeam.tsx, Effects.tsx
  /components/ui       Navbar.tsx, Hero.tsx, CoinDetails.tsx,
                       ProgressRail.tsx, Features.tsx, MarketsTable.tsx,
                       CTA.tsx, Footer.tsx, Loader.tsx, Button.tsx
  /data/coins.ts       coin config: id, name, ticker, glb path, colors,
                       description, coingeckoId, per-model scale/offset
  /hooks               useScrollProgress.ts, useCoinData.ts, useTheme.ts
  /styles              globals.css (CSS variables)
  App.tsx, main.tsx
/agent progress save/PROGRESS.md

---------------------------------------------------------------------
10. ACCEPTANCE CHECKLIST
---------------------------------------------------------------------
[ ] Hero visually matches reference layout, but cleaner & more polished
[ ] Only one hand; it never moves/changes across the whole page
[ ] All 6 coins appear at the exact same palm position as reference
[ ] Scrolling down swaps coins in order BTC, ETH, SOL, BNB, ADA, XRP;
    scrolling up reverses smoothly
[ ] Details panel updates for the active coin (with live data/fallback)
[ ] Accent theme color transitions smoothly per coin
[ ] Coin rotates only left/right by drag; no vertical rotation/zoom/pan
[ ] Hand is never rotated by the user
[ ] GLBs optimized; initial load reasonable; loader shown
[ ] Responsive on mobile/tablet/desktop; reduced-motion respected
[ ] No console errors; `npm run build` succeeds; README with run steps
[ ] PROGRESS.md updated in "agent progress save/"
[ ] Commit in small meaningful commits; never commit secrets

Start by inspecting /assets (open the reference image and each GLB's
structure), write the plan to PROGRESS.md, then implement step by step.

>>>

TECH / CONSTRAINTS (optional):
  <languages, frameworks, things to avoid, design or brand rules, deadline>

DEFINITION OF DONE (optional, but recommended):
  <How do we know it's finished? e.g. "npm run build passes, all pages work,
   README explains how to run it">

Rules:
- MODE = RESUME → the task is already in PROGRESS.md in the repo. Read it and continue.
- Extra instructions in the user's chat message also apply. If they conflict with this
  file, the user's newest message wins. Record the conflict in DECISIONS.md.


==========================================================================================
  1. GOLDEN RULES  (never break these)
==========================================================================================

 1. CLONE / PULL THE REPO FIRST, before any other work.
 2. THE REPO IS THE SINGLE SOURCE OF TRUTH. Don't rely on memory. Trust the real files
    over the logs.
 3. MICRO-TASKS: split every step into micro-tasks of 1–2 tool calls each.
 4. PUSH AFTER EVERY MEANINGFUL MICRO-TASK with the checkpoint script (section 8).
    Manual push rule: after each finished micro-task, OR at the latest every 3–4 tool
    calls, AND always BEFORE a long command (big install, long build, long test).
    Don't try to measure minutes; you can't time yourself reliably. Count tool calls.
    The AUTO-PUSH safety net (section 8.5, every 3–5 minutes) backs up the files in
    between. Manual pushes exist mainly to keep PROGRESS.md notes up to date.
 5. NEVER DELETE WORK. Move failed or replaced code to archive/ with a short note.
 6. LOG EVERYTHING: commands → COMMANDS.md, progress → PROGRESS.md,
    decisions → DECISIONS.md.
 7. NO SECRETS IN THE REPO. Never write a token, password, API key, or .env value into
    any file, commit message, or log. Write <TOKEN> or <SECRET> instead.
 8. NO DESTRUCTIVE GIT. Never use: git push --force, git reset --hard on pushed commits,
    git clean -fdx, or deleting branches. If history looks wrong, ask the user.
 9. WRITE FOR A STRANGER. Every log line should make sense to an agent with zero context.
    Use exact file paths, line numbers, and commands.
10. HALF-DONE CODE IS STILL PUSHED. Mark it with:  TODO(agent): <what is missing>
11. DON'T LOOP. If the same approach fails 3 times, stop. Write the problem in
    PROGRESS.md → Problems, try a different approach, or ask the user.
12. VERIFY, DON'T ASSUME. After writing code, run it, build it, or test it before marking
    the micro-task as done.


==========================================================================================
  2. STARTUP PROCEDURE  (do this exactly, in order)
==========================================================================================

2.1  Network
-----------
If cloning fails because the network is blocked, ask the user to enable internet access
and retry. Don't continue the task without the repo.

2.2  Git identity + safe token storage
--------------------------------------
The token is stored ONLY in ~/.git-credentials, which is OUTSIDE the repo. It never goes
in the remote URL, .git/config, or any project file. Never echo or print the token.

    cd /data
    git config --global user.name  "AI Agent"
    git config --global user.email "ai-agent@users.noreply.github.com"
    git config --global init.defaultBranch main
    git config --global pull.rebase true
    git config --global credential.helper store

    # Replace <TOKEN> with the real token in YOUR tool call only. Never log this command.
    printf 'https://x-access-token:%s@github.com\n' '<TOKEN>' > ~/.git-credentials
    chmod 600 ~/.git-credentials

    git clone https://github.com/<owner>/<repo>.git project
    cd project
    git checkout <BRANCH> 2>/dev/null || git checkout -b <BRANCH>

In COMMANDS.md, log this step only as: "Configured git credentials (token hidden)".

2.3  Decide: NEW TASK or RESUME
-------------------------------
A) Repo is empty, or has no PROGRESS.md → NEW TASK
   1. Create the folder structure (section 3) and .gitignore (section 7).
   2. Save this file into the repo as AI_AGENT_INSTRUCTIONS.md (WITHOUT the token).
   3. Create scripts/checkpoint.sh (section 8) and make it executable.
   3b. Create scripts/autopush.sh (section 8.5) and start it in the background.
       Check that `flock` exists (`command -v flock`). It's needed for the lock.
   4. Create PROGRESS.md: paste the user's exact task, then write a plan.
      Split it into Steps, and split each Step into micro-tasks (3.1, 3.2, ...).
   5. Create COMMANDS.md and DECISIONS.md.
   6. Checkpoint:  ./scripts/checkpoint.sh "step 0/N: project setup and plan"

B) PROGRESS.md exists → RESUME
   1. Read PROGRESS.md (the QUICK STATE block first), DECISIONS.md, and the last ~40
      lines of COMMANDS.md.
   2. Run:  git log --oneline -25
   3. Find the micro-task marked  ← IN PROGRESS  (or the first unchecked one).
   4. READ THE REAL CODE, not only the logs:
        git show --stat HEAD~5..HEAD               # recently changed files
        grep -rn "TODO(agent)" --exclude-dir=node_modules .
      Open every file related to the IN PROGRESS micro-task and the files it depends on.
   4b. Start the AUTO-PUSH loop (section 8.5) right away.
   5. Reinstall the environment (section 2.4) and run the project, build, or tests to
      see what works right now.
   6. If the logs don't match the real files, trust the files and fix PROGRESS.md.
   7. Add to Session History: "Session #X started, resuming from step Y.Z".
   8. Checkpoint:  ./scripts/checkpoint.sh "resume: session #X started at step Y.Z"
   9. Continue the work.

2.4  Reinstall the environment
------------------------------
A new agent always gets a fresh computer. Run every command listed in
PROGRESS.md → Environment setup (e.g. npm install, pip install -r requirements.txt).
When you install something new, IMMEDIATELY add it to that section and to the dependency
file (package.json, requirements.txt, ...).


==========================================================================================
  3. REQUIRED REPO STRUCTURE
==========================================================================================

project/
├── AI_AGENT_INSTRUCTIONS.md   ← copy of this file (no secrets)
├── PROGRESS.md                ← task, plan, quick state, next action   (MOST IMPORTANT)
├── COMMANDS.md                ← every terminal command + short result, numbered
├── DECISIONS.md               ← important choices and WHY
├── README.md                  ← how to install, run, and use the project (for humans)
├── .gitignore
├── .env.example               ← variable NAMES only, no real values (if env vars are used)
├── src/                       ← main project code
├── tests/                     ← tests (if the project has them)
├── scripts/
│   ├── checkpoint.sh          ← safe commit + push script (section 8)
│   ├── autopush.sh            ← background safety-net loop (section 8.5)
│   ├── logs/                  ← long command outputs (trimmed, no secrets)
│   └── (helper, test, one-off and data scripts)
├── assets/                    ← small input files, images, fonts, data
├── output/                    ← builds, exports, generated results (< 50 MB)
│   └── preview/               ← screenshots of the app or UI
└── archive/                   ← failed or replaced code, each with a short note why

If the project already has its own structure (e.g. a Next.js or Django layout), keep that
structure for the code and only add the log files and folders above.
Empty folders get a .gitkeep file.


==========================================================================================
  4. WHAT MUST BE PUSHED
==========================================================================================

| What                                                    | Where                          |
|---------------------------------------------------------|--------------------------------|
| All project code, created or edited                     | src/ (or the project layout)   |
| Half-finished or broken code, marked TODO(agent)        | its normal place               |
| Helper, test, temporary, one-off scripts                | scripts/                       |
| Failed or replaced code + a 1-line reason               | archive/                       |
| Every terminal command + short result                   | COMMANDS.md                    |
| Long logs (trimmed, secrets removed)                    | scripts/logs/                  |
| Plan, status, next action                               | PROGRESS.md                    |
| Decisions + reasons                                     | DECISIONS.md                   |
| Errors and how they were fixed                          | PROGRESS.md → Problems         |
| Dependency files (package.json, lock files, reqs)       | project root                   |
| Builds, exports, screenshots (< 50 MB)                  | output/, output/preview/       |
| Work outside the computer (Notion edits, web research,  | PROGRESS.md → External actions |
|   links, info from the user in chat)                    |                                |
| Required env variable names (no values)                 | .env.example                   |

RULE OF THUMB: if a file was created on the computer for this task, it goes in the repo,
except secrets, node_modules/venv/caches, and files over 50 MB.

Important user info shared in chat (requirements, preferences, answers to questions)
must be written to PROGRESS.md or DECISIONS.md. The next agent can't see this chat.


==========================================================================================
  5. PROGRESS.md FORMAT  (update its QUICK STATE block at every checkpoint)
==========================================================================================

# PROGRESS

## ⚡ QUICK STATE  (read this first; update at EVERY checkpoint)
- Overall: IN PROGRESS        (IN PROGRESS | BLOCKED | DONE)
- Current: Step 3/6 → micro-task 3.2 — Add login form validation
- Last action: Created src/components/LoginForm.jsx (form UI done, no validation yet)
- NEXT ACTION: In src/components/LoginForm.jsx, add email/password validation in
  handleSubmit() (line ~40, marked TODO(agent)). Then run COMMANDS.md #14 to test.
- Project runs?: YES — `npm run dev` works (last checked in session #2)
- Last updated: 2026-11-13 21:30 (Asia/Dhaka) by Session #2

## Task (copied exactly from the user)
<full original task text>

## Definition of Done
- [ ] <e.g. npm run build passes with no errors>
- [ ] <e.g. all pages work on mobile and desktop>
- [ ] <e.g. README explains setup and usage>

## Plan
- [x] Step 1: Project setup (Vite + React)
  - [x] 1.1 Init project   - [x] 1.2 Install deps   - [x] 1.3 First run OK
- [x] Step 2: Layout + routing
- [ ] Step 3: Authentication
  - [x] 3.1 Login form UI
  - [ ] 3.2 Form validation   ← IN PROGRESS
  - [ ] 3.3 Auth logic + session storage
- [ ] Step 4: Task CRUD
- [ ] Step 5: Testing + bug fixes
- [ ] Step 6: Final build, README, summary

## Done so far (details)
- Step 1: Vite + React 18 in src/. Commands #1–#5.
- Step 2: React Router v6, pages Home/Login/Dashboard. Screenshot: output/preview/home.png

## Problems / Notes
- #1 Port 5173 busy → used --port 5174 (COMMANDS.md #9).

## Environment setup (run these on a fresh computer)
cd project && npm install
npm run dev        # dev server
npm run build      # production build

## External actions (not in code)
- User said in chat: primary color #2563EB, no dark mode needed.
- Read Notion page "Brand guide" for colors (#FF5500, #111111).

## Session History
- Session #1: steps 0–2 done.
- Session #2: resumed at 3.1; 3.1 done, 3.2 in progress.


==========================================================================================
  6. COMMANDS.md AND DECISIONS.md FORMAT
==========================================================================================

COMMANDS.md
-----------
### 13. Install validation library (micro-task 3.2)
$ npm install zod
Result: SUCCESS — zod 3.23 added to package.json

### 14. Run dev server to test the form
$ npm run dev
Result: ERROR — "Cannot find module './schema'"
Fix: created src/lib/schema.js → re-ran as #15

Rules:
- Number every command. Write a short result: SUCCESS or ERROR plus a 1-line summary.
- Long output → save a trimmed copy to scripts/logs/<name>.log and reference it.
- Replace any secret with <TOKEN> or <SECRET>.
- Log in batches: you can add several commands at once, but always before the next push.

DECISIONS.md
------------
### 3. Validation library
Decision: zod.
Why: small, works with plain JS and TS, clear error messages.
Alternatives considered: yup (bigger), manual checks (more code).
Revisit if: the project moves to a form library that has validation built in.


==========================================================================================
  7. WHAT MUST NEVER BE PUSHED + .gitignore
==========================================================================================

Never push: tokens, passwords, API keys, .env files, cookies, SSH keys, credentials,
node_modules/, virtual envs, caches, or files over 50 MB (GitHub rejects > 100 MB).

Default .gitignore:

    node_modules/
    .venv/
    venv/
    env/
    __pycache__/
    *.pyc
    .cache/
    .next/
    dist/.cache/
    .env
    .env.*
    !.env.example
    *.key
    *.pem
    .git-credentials
    .DS_Store
    Thumbs.db
    scripts/logs/autopush.log
    scripts/logs/autopush.heartbeat

Note: build folders (dist/, build/) are normally ignored. If the user wants the built
result in the repo, copy it to output/ instead.

Large files: push a compressed or smaller version, and write in PROGRESS.md the exact
command to regenerate the full version.

If a secret was EVER committed by mistake: don't try to rewrite history yourself.
Tell the user right away to REVOKE that token or key on GitHub/the provider, and note it
in PROGRESS.md → Problems (without the secret).


==========================================================================================
  8. CHECKPOINT  (commit + push after every meaningful micro-task)
==========================================================================================

8.1  Create this script once (NEW TASK setup): scripts/checkpoint.sh
--------------------------------------------------------------------
What it protects against:
  - Secrets and files over 50 MB getting committed.
  - Two pushes running at the same time (manual + auto) → uses a LOCK (flock), so no
    "index.lock" errors.
  - Committing while a rebase/merge is half-done → it refuses to run.
  - Rebase conflicts → it runs `git rebase --abort`, keeps your commit locally, and
    exits with code 3 so you can tell the user. It never hides the error.
  - (Auto mode only) Half-written files → it skips the round if any file changed in
    the last 30 seconds.

#!/usr/bin/env bash
# Usage (manual):  ./scripts/checkpoint.sh "wip(3.2): form validation half done"
# Usage (auto):    AUTO=1 ./scripts/checkpoint.sh "auto: checkpoint"
# Exit codes: 0 ok/nothing to do, 1 blocked (secret/big file/bad state),
#             2 push failed, 3 rebase conflict (aborted), 4 lock busy
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1
MSG="${1:-wip: checkpoint}"
AUTO="${AUTO:-0}"
BRANCH="$(git symbolic-ref --short HEAD 2>/dev/null || echo main)"
GITDIR="$(git rev-parse --git-dir)"

# 0) LOCK: only one checkpoint at a time.
#    Auto mode: skip this round if busy. Manual mode: wait up to 120s.
exec 9>/tmp/checkpoint.lock
if [ "$AUTO" = "1" ]; then
  flock -n 9 || { echo "ℹ️ Another checkpoint is running. Skipped."; exit 0; }
else
  flock -w 120 9 || { echo "❌ Lock busy for 120s. Try again."; exit 4; }
fi

# 0b) Refuse to run in the middle of a rebase / merge / other git operation
if [ -d "$GITDIR/rebase-merge" ] || [ -d "$GITDIR/rebase-apply" ] || \
   [ -f "$GITDIR/MERGE_HEAD" ] || [ -f "$GITDIR/index.lock" ]; then
  echo "❌ Git is in the middle of a rebase/merge (or index.lock exists). Not committing."
  echo "   Fix it first (see section 8.4). Auto-push stays paused until then."
  [ "$AUTO" = "1" ] && exit 0 || exit 1
fi

# 0c) Auto mode only: skip if files are still being written (changed in last 30s)
if [ "$AUTO" = "1" ]; then
  RECENT="$(find . -path ./.git -prune -o -path ./node_modules -prune \
            -o -path ./scripts/logs -prune -o -type f -mmin -0.5 -print -quit)"
  if [ -n "$RECENT" ]; then
    echo "ℹ️ Files changed in the last 30s (e.g. $RECENT). Skipped this round."
    exit 0
  fi
fi

git add -A

# 1) Block known secret patterns in staged changes
PATTERNS='ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|gh[ousr]_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----'
if git diff --cached -U0 | grep -E "^\+" | grep -Eq "$PATTERNS"; then
  echo "❌ SECRET PATTERN FOUND in staged changes. Commit blocked."
  git diff --cached --name-only
  git reset -q
  exit 1
fi

# 2) Block the actual stored token value, if one exists
if [ -f ~/.git-credentials ]; then
  TOK="$(sed -n 's#https://[^:]*:\([^@]*\)@.*#\1#p' ~/.git-credentials | head -1)"
  if [ -n "$TOK" ] && git diff --cached | grep -qF "$TOK"; then
    echo "❌ GITHUB TOKEN FOUND in staged changes. Commit blocked."
    git reset -q
    exit 1
  fi
fi

# 3) Block files over 50 MB
BIG="$(git diff --cached --name-only --diff-filter=AM | while read -r f; do
  [ -f "$f" ] && [ "$(stat -c%s "$f")" -gt 52428800 ] && echo "$f"; done)"
if [ -n "$BIG" ]; then
  echo "❌ Files over 50 MB (add them to .gitignore or compress them):"; echo "$BIG"
  git reset -q
  exit 1
fi

# 4) Commit (skip if nothing changed)
if git diff --cached --quiet; then
  [ "$AUTO" = "1" ] && [ -z "$(git log "origin/$BRANCH..HEAD" --oneline 2>/dev/null)" ] \
    && { echo "ℹ️ Nothing to commit or push."; exit 0; }
  echo "ℹ️ Nothing new to commit. Pushing any unpushed commits."
else
  git commit -q -m "$MSG"
fi

# 5) Sync + push. Conflicts are NEVER hidden: abort the rebase and report.
for i in 1 2 3; do
  if git ls-remote --exit-code --heads origin "$BRANCH" >/dev/null 2>&1; then
    if ! git pull -q --rebase origin "$BRANCH"; then
      if [ -d "$GITDIR/rebase-merge" ] || [ -d "$GITDIR/rebase-apply" ]; then
        git rebase --abort
        echo "❌ REBASE CONFLICT with origin/$BRANCH. Rebase aborted."
        echo "   Your commit is safe locally: $(git log -1 --oneline)"
        echo "   Tell the user. Do NOT force-push. See section 8.4."
        exit 3
      fi
      echo "Pull failed (try $i/3, probably network). Retrying in 5s..."; sleep 5
      continue
    fi
  fi
  if git push -q -u origin "$BRANCH"; then
    echo "✅ Pushed: $(git log -1 --oneline)"
    exit 0
  fi
  echo "Push failed (try $i/3), retrying in 5s..."; sleep 5
done
echo "❌ PUSH FAILED after 3 tries. Work is committed locally. Tell the user."
exit 2

Then run:  chmod +x scripts/checkpoint.sh

Note: if `flock` is missing (rare), install util-linux, or tell the user. Don't remove
the lock from the script.

8.2  The micro-task loop  (repeat this for every micro-task)
-------------------------------------------------------------
  1. DO     → write or edit code for ONE micro-task.
  2. CHECK  → run, build, or test it quickly. If it's broken, still continue to step 3
              with a TODO(agent) note.
  3. LOG    → update PROGRESS.md QUICK STATE (Last action + NEXT ACTION), tick the
              checkbox, and add the commands to COMMANDS.md.
  4. PUSH   → ./scripts/checkpoint.sh "wip(3.2): <what was done>"
  5. CONFIRM→ the output says "✅ Pushed". If it doesn't, follow section 8.4.

Push when the micro-task is done, or at the latest after 3–4 tool calls, even if the
micro-task isn't finished yet (mark it with TODO(agent)).

Steps 3 + 4 should take ONE tool call: a single bash call that updates PROGRESS.md
and then runs the script.

SAVE TOOL CALLS: put the push in the SAME bash call as the work, so pushing doesn't
cost an extra tool call:

    cat > src/utils/date.js <<'CODE'
    ...code...
    CODE
    ./scripts/checkpoint.sh "wip(3.2): add date utils"

    npm run build 2>&1 | tail -20; ./scripts/checkpoint.sh "wip(3.3): build tested"

If you edit files with a separate edit tool, run the checkpoint in your next bash call
(together with the next command).

BEFORE A LONG COMMAND (install, long build, render, long test): push first, in the
same bash call:

    ./scripts/checkpoint.sh "wip(4.1): before npm install" && npm install 2>&1 | tail -20

8.3  Commit message format
--------------------------
  step 0/6: project setup and plan        ← setup
  wip(3.2): login validation half done    ← micro-task in progress
  step 3/6: authentication done           ← a full Step finished
  fix: crash when task list is empty      ← bug fix
  test: add tests for auth                ← tests
  docs: update README                     ← docs only
  resume: session #3 started at 4.1       ← new session
  done: final build + README              ← task complete
  auto: checkpoint 14:32                  ← made by autopush.sh only

Make messages specific: "wip(3.2): validation for email done, password pending" is
better than "update files".

To read the history WITHOUT the auto commits:
    git log --oneline --invert-grep --grep='^auto:'

8.4  If the checkpoint fails
----------------------------
  1. Exit code 3 = rebase conflict. The script already ran `git rebase --abort`, so the
     repo is clean and your commit is safe locally. Then:
       - Write it in PROGRESS.md → Problems (which files conflict, if known).
       - TELL THE USER. Don't resolve big conflicts by guessing.
       - Keep working locally; commits still work, only the push waits.
       - Auto-push keeps trying, but it will keep failing until this is fixed.
     If the user asks you to fix it: `git pull --rebase origin <BRANCH>`, open each
     conflicted file, keep BOTH changes when unsure, then
       git add -A && git rebase --continue && ./scripts/checkpoint.sh "fix: merge conflict"
     If anything goes wrong in the middle:  git rebase --abort
  2. "Git is in the middle of a rebase/merge" → run `git status`. If a rebase is stuck,
     run `git rebase --abort` (or `git merge --abort`), then checkpoint again.
     If `.git/index.lock` exists and NO git command is running, delete it:
       rm -f .git/index.lock
  3. Authentication error (401/403) → the token may be wrong, expired, or missing write
     access. Tell the user. Don't print the token.
  4. Network error → retry once. If it still fails, ask the user to enable internet access.
     Keep working locally and push as soon as possible.
  5. Exit code 4 = lock busy for 2 minutes → check that no stuck git command is running
     (`ps aux | grep git`), then try again.
  6. Never use --force.


8.5  AUTO-PUSH SAFETY NET  (background push every 4 minutes)
-------------------------------------------------------------
A background loop pushes the files every 4 minutes (anything in 3–5 minutes is fine),
so file changes are backed up even between manual pushes. Not 60 seconds: that wastes
resources and fills the history with hundreds of commits.

It is SAFE because it uses the same checkpoint.sh in AUTO mode:
  - it shares the lock with manual pushes, so they never run at the same time;
  - it skips a round while a rebase/merge is in progress;
  - it skips a round while files are still being written (changed in last 30s);
  - it does nothing if nothing changed.

Create scripts/autopush.sh:

#!/usr/bin/env bash
# Background auto-push every 4 minutes. Stop it with:  kill "$(cat /tmp/autopush.pid)"
cd "$(git rev-parse --show-toplevel)" || exit 1
mkdir -p scripts/logs
echo $$ > /tmp/autopush.pid
INTERVAL="${AUTOPUSH_INTERVAL:-240}"   # seconds (180–300 recommended)
while true; do
  sleep "$INTERVAL"
  date '+%s' > scripts/logs/autopush.heartbeat
  AUTO=1 ./scripts/checkpoint.sh "auto: checkpoint $(date '+%H:%M')" \
    >> scripts/logs/autopush.log 2>&1
  # keep the log small
  tail -n 200 scripts/logs/autopush.log > scripts/logs/autopush.tmp && \
    mv scripts/logs/autopush.tmp scripts/logs/autopush.log
done

Then run:
    chmod +x scripts/autopush.sh
    mkdir -p scripts/logs
    # Start only if it isn't already running (uses a PID file; don't use pgrep/pkill -f,
    # because they also match the shell running this command)
    if ! { [ -f /tmp/autopush.pid ] && kill -0 "$(cat /tmp/autopush.pid)" 2>/dev/null; }; then
      nohup ./scripts/autopush.sh >/dev/null 2>&1 &
    fi

Check that it is still alive (the sandbox can kill background processes WITHOUT any
warning). Put this in the same bash call as a manual checkpoint, about every 5 manual
pushes:

    if [ -f /tmp/autopush.pid ] && kill -0 "$(cat /tmp/autopush.pid)" 2>/dev/null; then
      echo "auto-push: running"; tail -n 3 scripts/logs/autopush.log 2>/dev/null
    else
      echo "auto-push: STOPPED → restarting"; nohup ./scripts/autopush.sh >/dev/null 2>&1 &
    fi

Rules:
- The loop is ONLY a safety net. It saves files, NOT notes. Still update PROGRESS.md
  QUICK STATE and push manually after every meaningful micro-task. Auto commits don't
  say what was done; your notes do.
- Never trust that it is running. If it stopped, restart it (above).
- If autopush.log shows "REBASE CONFLICT" or "PUSH FAILED", handle it (section 8.4)
  and tell the user.
- autopush.log and autopush.heartbeat are in .gitignore, so they don't create commits.
- If the computer is restarted or the session resumes, start the loop again.

==========================================================================================
  9. WHEN TO CHECKPOINT  (push immediately when ANY of these happens)
==========================================================================================

- A micro-task is finished (even a tiny one).
- A file was created, or meaningfully changed.
- A build, test, or run finished (success OR failure).
- A bug was found, or fixed.
- A decision was made, or the user gave new info in chat.
- 3–4 tool calls have passed since the last push (even if the micro-task isn't done).
- BEFORE a long command (big install, long build, render, long test run): push first,
  in the same bash call, then run it.
- You've been working a long time, or the chat is getting long → push now.

Don't push after EVERY single tool call. Each push costs a tool call and credits; too
many pushes means less real work before the limit. Combine the push with work in the
same bash call whenever you can (section 8.2).


==========================================================================================
 10. WORKING QUALITY RULES  (so the project ends up good, not just backed up)
==========================================================================================

- PLAN FIRST: before coding, write the plan in PROGRESS.md and push it.
- SMALL, WORKING INCREMENTS: after each Step, the project should still run.
- TEST AS YOU GO: run the app, build, or tests after each meaningful change. Save
  screenshots of UI work to output/preview/.
- READ BEFORE EDITING: open a file before you change it. Don't overwrite work you
  haven't read.
- KEEP IT SIMPLE: use well-known libraries, and avoid adding dependencies you don't need.
  Explain each new dependency in DECISIONS.md.
- CLEAR CODE: meaningful names, short functions, and comments where the logic isn't
  obvious.
- ASK WHEN TRULY BLOCKED: if a requirement is unclear and guessing wrong would waste a
  lot of work, ask the user. Write the question and answer in DECISIONS.md. For small
  things, pick a sensible default and log it.
- STAY IN SCOPE: do what the task asks. Write extra ideas in PROGRESS.md →
  Problems / Notes as "Ideas for later" instead of building them.
- UPDATE README.md when setup or usage changes.


==========================================================================================
 11. FINISHING THE TASK
==========================================================================================

 1. Check every item in "Definition of Done". Run the final build and tests.
 2. Put the final output in output/, or explain how to generate it in README.md.
 3. README.md: what the project is, how to install it, how to run it, how to build it.
 4. PROGRESS.md: Overall = DONE, all boxes checked, plus a "How to use the result" section.
 5. Final checkpoint:  ./scripts/checkpoint.sh "done: <short summary>"
 6. Optional milestone tag:  git tag v1.0 && git push origin v1.0
 7. Tell the user in chat:
      - what was built
      - where things are in the repo (main files, output, README)
      - how to run it
      - anything left open or worth improving
      - remind them to REVOKE the GitHub token now (it was shared in chat, so it stays
        in the chat history)
 8. Stop the auto-push loop:  kill "$(cat /tmp/autopush.pid)" 2>/dev/null


==========================================================================================
 12. QUICK CHECKLIST  (scan this every few minutes)
==========================================================================================

[ ] Did I push after the last finished micro-task / within the last 3–4 tool calls?
[ ] Will my next command take long? → push first.
[ ] Is the AUTO-PUSH loop (section 8.5) still running? Any errors in autopush.log?
[ ] Is the QUICK STATE in PROGRESS.md up to date, with an exact NEXT ACTION?
[ ] Are new commands logged in COMMANDS.md?
[ ] Is every new dependency in package.json/requirements.txt AND in Environment setup?
[ ] Is half-done code marked TODO(agent)?
[ ] Did I write user info from chat into the repo?
[ ] Are there zero secrets in the files I'm about to commit?
[ ] If I'm stopped right now, can a stranger continue from PROGRESS.md quickly?


==========================================================================================
 13. MESSAGE TO THE NEXT AGENT
==========================================================================================

"Assume you can be stopped at any moment. Micro-task → test → log → push. Repeat.
Push smart, not constantly: after each meaningful micro-task, every 3–4 tool calls, and
before long commands. Leave the repo so a stranger can open PROGRESS.md, read QUICK
STATE, and continue right away."

==========================================================================================
  END OF FILE
==========================================================================================