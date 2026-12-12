#!/system/bin/sh
# Hide the Morphe cards as early as possible. Renames only, nothing waits here.
MC_MODDIR=${0%/*}
. "$MC_MODDIR/common.sh"
mc_apply_cards
