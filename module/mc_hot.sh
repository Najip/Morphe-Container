#!/system/bin/sh
# Run by KernelSU right after a hot install: restart the service loop on the new files, refresh the card.
MC_MODDIR=${0%/*}
. "$MC_MODDIR/common.sh"
mc_stop_loop
mc_apply_cards
mc_update_status >/dev/null
nohup sh "$MC_MODDIR/service.sh" >/dev/null 2>&1 &
