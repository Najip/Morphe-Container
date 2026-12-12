#!/system/bin/sh
# Morphe Container installer. Installs hot (no reboot) where the manager allows it.
SKIPUNZIP=0
LIVE_DIR=/data/adb/modules/morphe-container
DATA=/data/adb/morphe-container

ui_print "- Morphe Container"
ui_print "  Morphe apps stay in /data/adb/modules, so Morphe Manager"
ui_print "  keeps managing them (update, remount, unmount, remove)."
ui_print "  Only their cards are hidden; this module's card counts them."

set_perm_recursive "$MODPATH" 0 0 0755 0644
for f in "$MODPATH"/*.sh; do set_perm "$f" 0 0 0755; done

mkdir -p "$DATA" && chmod 700 "$DATA"
# Any install is up to date: the "update available" note goes
rm -f "$DATA/self_update.note"

# Hot install: KernelSU with the hot install API swaps the files in after this script, then runs mc_hot.sh.
# Other managers: copy over the live module ourselves when it is already there; a first install waits for a boot.
HOT=0
if [ "$KSU_HAS_HOT_INSTALL" = true ] && [ "$MODPATH" != "$LIVE_DIR" ]; then
  MODULE_HOT_INSTALL_REQUEST=true
  MODULE_HOT_RUN_SCRIPT=mc_hot.sh
  HOT=1
elif [ "$MODPATH" = "$LIVE_DIR" ]; then
  HOT=1
elif [ -d "$LIVE_DIR" ] && [ -f "$LIVE_DIR/module.prop" ]; then
  for f in "$MODPATH"/*.sh; do
    case "${f##*/}" in customize.sh) continue ;; esac
    cp -f "$f" "$LIVE_DIR/${f##*/}"
  done
  mkdir -p "$LIVE_DIR/bin"
  [ -f "$MODPATH/bin/dl.jar" ] && cp -f "$MODPATH/bin/dl.jar" "$LIVE_DIR/bin/dl.jar"
  rm -rf "$LIVE_DIR/webroot.new" && cp -af "$MODPATH/webroot" "$LIVE_DIR/webroot.new" &&
    rm -rf "$LIVE_DIR/webroot" && mv "$LIVE_DIR/webroot.new" "$LIVE_DIR/webroot"
  cp -f "$MODPATH/module.prop" "$LIVE_DIR/module.prop"
  sh "$LIVE_DIR/mc_hot.sh" >/dev/null 2>&1
  HOT=1
fi

# Hide the Morphe cards right away (renames only)
MC_MODDIR="$MODPATH" . "$MODPATH/common.sh"
mc_apply_cards
ui_print "- Contained $(mc_count) Morphe app(s)"

if [ "$HOT" = 1 ]; then ui_print "- Live now, no reboot needed"; else ui_print "- Reboot to start the status card"; fi
# For the WebUI updater: how this install ended
echo "$([ "$HOT" = 1 ] && echo hot || echo reboot)" > "$DATA/install_state"
