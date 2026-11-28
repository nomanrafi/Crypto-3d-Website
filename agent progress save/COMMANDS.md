# COMMANDS

### 1. Git setup + clone
$ git config ... ; (configured git credentials, token hidden) ; git clone https://github.com/nomanrafi/Crypto-3d-Website.git project
Result: SUCCESS — repo had assets/ and `agent progress save/New Text Document.txt` (empty)

### 2. Created agent tooling files and .gitignore
Result: SUCCESS

### 3. (Session #1) npm install + gltf-transform optimize → public/models (see scripts/logs/optimize.log)
Result: SUCCESS

### 4. (Session #2) Configured git credentials (token hidden); git pull; npm install
Result: SUCCESS

### 5. node "agent progress save/scripts/bounds.mjs"
Result: SUCCESS — bounds in agent progress save/scripts/logs/bounds.log

### 6. (Session #6) npm install ; npx tsc -b ; npx vite build
Result: SUCCESS — all pass (logs in agent progress save/scripts/logs/)

### 7. (Session #13) Configured git credentials (token hidden); git clone; npm install; npm run build
Result: SUCCESS — build passes (vite 8, ~2 s)

### 8. (Session #13) Wrote README.md
Result: SUCCESS
- S17: npm install; npm run build (OK); npx vite preview --port 4173; COIN=1 node shot-mobile.mjs (OK)
- Session #19: edited Hand.tsx/layout.ts (floating); npm install; npm run build (OK)
- S22: npm install; npm run build (OK); vite preview :4173; ONLY_HERO=1 node shot.mjs (OK)
- S23: npm install; npm run build (OK); vite preview :4173; ONLY_HERO=1 node shot.mjs; COIN=0 node shot-mobile.mjs (OK). Raised hand hy -1.1→-0.8 (user request).
- S27: npm install; npm run build (OK); vite preview :4173; ONLY_COIN=1/2 node shot.mjs (OK). ETH scale 1.28, SOL 1.3 (user: make ETH/SOL as big as BTC).
