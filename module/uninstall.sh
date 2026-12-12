#!/system/bin/sh
# Every Morphe app gets its own card back, so nothing is lost when the container goes.
MC_MODDIR=${0%/*}
. "$MC_MODDIR/common.sh"
rm -f "$SHOW_ALL"
mc_unhide_all
rm -rf "$MC_DATA"
