#!/system/bin/sh
# Command entry for the WebUI and the Action button: sh mc.sh <command> [args]
MC_MODDIR="$(cd "$(dirname "$0")" && pwd)"
. "$MC_MODDIR/common.sh"

need_id() { mc_valid_id "$1" || { echo "bad module id: $1" >&2; exit 2; }; }

case "$1" in
  list)   mc_list ;;
  engine) # NoMount CLI and version, empty when only standard bind mounts are possible
    MC_NM="$(mc_nm)"; echo "nm=$MC_NM"; echo "version=$(mc_nm_version)" ;;
  status) mc_update_status ;;
  apply)  mc_apply_cards ;;
  show-all)  # show-all 1|0
    if [ "$2" = 1 ]; then : > "$SHOW_ALL"; else rm -f "$SHOW_ALL"; fi
    mc_apply_cards; mc_update_status >/dev/null ;;
  card)   # card <id> shown|hidden
    need_id "$2"
    grep -vxF "$2" "$SHOWN_LIST" > "$SHOWN_LIST.tmp" 2>/dev/null
    [ "$3" = shown ] && echo "$2" >> "$SHOWN_LIST.tmp"
    mv -f "$SHOWN_LIST.tmp" "$SHOWN_LIST"
    mc_apply_cards ;;
  enable) # enable <id> 1|0, takes effect at the next boot like a module card switch
    need_id "$2"
    if [ "$3" = 1 ]; then rm -f "$MODULES/$2/disable"; else : > "$MODULES/$2/disable"; fi
    mc_update_status >/dev/null ;;
  open)   need_id "$2"; sh "$MODULES/$2/action.sh" ;;
  log)
    need_id "$2"
    echo "== log.txt =="; cat "$MODULES/$2/log.txt" 2>/dev/null || echo "(none yet)"
    echo; echo "== post-fs-data.log =="; cat "$MODULES/$2/post-fs-data.log" 2>/dev/null || echo "(none yet)" ;;
  note)   # note <text>: the update note on the status card (empty text removes it)
    if [ -n "$2" ]; then printf '%s\n' "$2" > "$UPD_NOTE"; else rm -f "$UPD_NOTE"; fi
    mc_update_status >/dev/null ;;
  prefs-get) cat "$MC_DATA/webui_prefs" 2>/dev/null ;;
  prefs-set) printf 'lang=%s\ntheme=%s\nchannel=%s\nauto=%s\n' "$2" "$3" "$4" "$5" > "$MC_DATA/webui_prefs" ;;
  info)   # for the Report Issue form
    echo "model=$(getprop ro.product.manufacturer) $(getprop ro.product.model)"
    echo "android=$(getprop ro.build.version.release) (SDK $(getprop ro.build.version.sdk))"
    echo "rom=$(getprop ro.build.display.id)"
    if [ -x "$ADB/ksud" ] || [ -d "$ADB/ksu" ]; then r="KernelSU $("$ADB/ksud" -V 2>/dev/null | awk '{print $2}')"
    elif [ -d "$ADB/ap" ]; then r="APatch"
    elif command -v magisk >/dev/null 2>&1; then r="Magisk $(magisk -v 2>/dev/null)"
    else r="unknown"; fi
    echo "root=$r"
    echo "apps=$(mc_count)"
    MC_NM="$(mc_nm)"; v="$(mc_nm_version)"; echo "nomount=${v:-none}" ;;
  *) echo "usage: mc.sh list|status|apply|show-all|card|enable|open|log|note|prefs-get|prefs-set|info" >&2; exit 2 ;;
esac
