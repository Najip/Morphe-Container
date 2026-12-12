#!/system/bin/sh
# Keeps the Morphe cards contained and the status card current.
MC_MODDIR=${0%/*}
. "$MC_MODDIR/common.sh"

until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 3; done
mc_set_desc "⏳ Checking Morphe mounts..."

# Every 10 s: hide new cards (Morphe writes a fresh module.prop on every install or update).
# The status is counted again when an app, a boot log, a setting or the update note changed, and every 5 min anyway.
last=""; tick=0
while true; do
  if [ -f "$MC_MODDIR/disable" ] || [ -f "$MC_MODDIR/remove" ]; then
    mc_unhide_all
    mc_set_desc "⏸️ Disabled: the Morphe cards are back in the module list"
    exit 0
  fi
  mc_apply_cards
  sig="$(for d in $(mc_dirs); do echo "$d $(stat -c %Y "$d/log.txt" 2>/dev/null) $([ -f "$d/disable" ] && echo d)"; done
         ls -l "$MC_DATA" 2>/dev/null)"
  if [ "$sig" != "$last" ] || [ "$tick" -ge 30 ]; then
    mc_update_status >/dev/null
    last="$sig"; tick=0
  fi
  tick=$((tick + 1))
  sleep 10
done
