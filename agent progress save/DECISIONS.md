# DECISIONS

### 1. Location of agent log files (conflict with instructions file)
Decision: PROGRESS.md, COMMANDS.md, DECISIONS.md, AI_AGENT_INSTRUCTIONS.md, checkpoint/autopush scripts, logs,
archive and preview screenshots live in `agent progress save/`, not in repo root.
Why: user's chat message (newest instruction wins): "agent progress save folder = only agent progress process files;
main website work outside that folder". Website code stays at repo root.

- 2026-11-28 (Session #19): CONFLICT — task section 3.1 says the hand never moves (only 1-2px bob). User's newest chat message: "3d hand ta floating korbe" (make the hand float). User wins → hand floats (±0.07 units bob + small sway/tilt), coin rides along. Tunable in layout.ts FLOAT.
- 2026-11-28 S27: ETH/SOL GLBs have wider pedestals so after height-normalization the symbol looked smaller than BTC; fixed with per-coin model.scale (ETH 1.28, SOL 1.3) instead of changing global ANCHOR, so BTC/BNB/ADA stay unchanged.
