#!/usr/bin/env bash
# Background auto-push every 4 minutes. Stop it with:  kill "$(cat /tmp/autopush.pid)"
cd "$(git rev-parse --show-toplevel)" || exit 1
L="agent progress save/scripts/logs"; mkdir -p "$L"
echo $$ > /tmp/autopush.pid
INTERVAL="${AUTOPUSH_INTERVAL:-240}"
while true; do
  sleep "$INTERVAL"
  date '+%s' > "$L/autopush.heartbeat"
  AUTO=1 "./agent progress save/scripts/checkpoint.sh" "auto: checkpoint $(date '+%H:%M')" >> "$L/autopush.log" 2>&1
  tail -n 200 "$L/autopush.log" > "$L/autopush.tmp" && mv "$L/autopush.tmp" "$L/autopush.log"
done
