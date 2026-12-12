#!/system/bin/sh
# Action button: the status, one line per app.
MC_MODDIR=${0%/*}
. "$MC_MODDIR/common.sh"
mc_update_status
MC_NM="$(mc_nm)"; v="$(mc_nm_version)"
echo "Mount engine: ${v:+NoMount $v available}${v:-standard bind mounts (NoMount not found)}"
echo
mc_list | while IFS="$(printf '\t')" read -r id pkg label ver en card st rs mode; do
  case "$st" in
    nomount) s="mounted, NoMount" ;; standard) s="mounted, standard (bind mount)" ;; other) s="mounted, other provider" ;;
    disabled) s="disabled" ;; missing) s="app not installed" ;;
    *) s="NOT mounted${rs:+: $rs}" ;;
  esac
  echo "• $label $ver: $s"
done
echo
echo "Open the WebUI to manage them."
