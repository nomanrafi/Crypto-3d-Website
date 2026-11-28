# DECISIONS

### 1. Location of agent log files (conflict with instructions file)
Decision: PROGRESS.md, COMMANDS.md, DECISIONS.md, AI_AGENT_INSTRUCTIONS.md, checkpoint/autopush scripts, logs,
archive and preview screenshots live in `agent progress save/`, not in repo root.
Why: user's chat message (newest instruction wins): "agent progress save folder = only agent progress process files;
main website work outside that folder". Website code stays at repo root.
