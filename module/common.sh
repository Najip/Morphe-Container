#!/system/bin/sh
# Morphe Container - shared functions (sourced by every script of the module).
#
# Morphe Manager keeps one folder per root-mounted app in /data/adb/modules/<pkg>-morphe and reads and
# writes it there. KernelSU, APatch and Magisk run the boot scripts of every folder in /data/adb/modules,
# but list a module card only for folders that have a module.prop. The container leaves each folder where
# it is and only renames module.prop to module.prop.hidden. Morphe never reads module.prop (it only writes
# its status line into it and ignores the error), so mounting, updating, unmounting and removing from
# Morphe keep working. An update in Morphe writes a fresh module.prop; the service loop hides it again.
# Details: docs/technical.md

ADB="${MC_TEST_ADB:-/data/adb}"
MODULES="$ADB/modules"
MC_ID=morphe-container
MC_DATA="$ADB/morphe-container"
SHOWN_LIST="$MC_DATA/shown.list"     # module ids whose own card stays visible
SHOW_ALL="$MC_DATA/show_all"         # exists = the container hides nothing
UPD_NOTE="$MC_DATA/self_update.note" # written by the WebUI when an update is found
[ -n "$MC_MODDIR" ] || MC_MODDIR="$MODULES/$MC_ID"
HIDDEN=module.prop.hidden
MOUNTINFO="${MC_TEST_MOUNTINFO:-/proc/1/mountinfo}"

mkdir -p "$MC_DATA" 2>/dev/null && chmod 700 "$MC_DATA" 2>/dev/null
[ -f "$SHOWN_LIST" ] || : > "$SHOWN_LIST" 2>/dev/null

mc_dirs() {
  for d in "$MODULES"/*-morphe; do
    [ -d "$d" ] || continue
    [ -f "$d/module.prop" ] || [ -f "$d/$HIDDEN" ] || continue
    echo "$d"
  done
}

mc_count() { mc_dirs | wc -l | tr -d ' '; }

# A Morphe module id: <package>-morphe, letters, digits, dot and underscore only
mc_valid_id() {
  case "$1" in
    *[!A-Za-z0-9._-]* | "" | -* | *..*) return 1 ;;
    *-morphe) [ -d "$MODULES/$1" ] ;;
    *) return 1 ;;
  esac
}

mc_card_shown() {
  [ -f "$SHOW_ALL" ] && return 0
  grep -qxF "$1" "$SHOWN_LIST" 2>/dev/null
}

mc_hide_one() {
  [ -f "$1/module.prop" ] && mv -f "$1/module.prop" "$1/$HIDDEN"
  return 0
}

# Morphe may have written a fresh module.prop meanwhile: that one wins, the old hidden copy goes.
mc_show_one() {
  if [ -f "$1/module.prop" ]; then rm -f "$1/$HIDDEN"
  elif [ -f "$1/$HIDDEN" ]; then mv -f "$1/$HIDDEN" "$1/module.prop"; fi
  return 0
}

# Brings every Morphe folder in line with the settings. Renames only, so it is cheap.
mc_apply_cards() {
  for d in $(mc_dirs); do
    if mc_card_shown "${d##*/}"; then mc_show_one "$d"; else mc_hide_one "$d"; fi
  done
}

mc_unhide_all() {
  for d in $(mc_dirs); do mc_show_one "$d"; done
}

mc_prop() { # <dir> <key>
  f="$1/module.prop"
  [ -f "$f" ] || f="$1/$HIDDEN"
  sed -n "s/^$2=//p" "$f" 2>/dev/null | head -n 1
}

# NoMount CLI, the same places Morphe looks
mc_nm() {
  for nm in "$MODULES/nomount/bin/nm" "$ADB/ksu/bin/nm" "$ADB/ap/bin/nm"; do
    [ -x "$nm" ] && "$nm" version >/dev/null 2>&1 && { echo "$nm"; return 0; }
  done
  return 1
}

mc_stock_path() { # <pkg>
  if [ -n "$MC_TEST_STOCK" ]; then echo "$MC_TEST_STOCK"; return; fi
  out="$(cmd package path "$1" 2>/dev/null | grep base)"
  p="$(echo "$out" | grep /data/app/ | head -n 1 | sed 's/package://')"
  [ -n "$p" ] || p="$(echo "$out" | head -n 1 | sed 's/package://')"
  echo "$p"
}

# disabled | missing | nomount | standard | other | notmounted
#   nomount   Morphe's NoMount rule redirects the stock path to the patched APK (kernel level, no mount table entry)
#   standard  a bind mount of the patched APK over the stock path (shows in the mount table)
#   other     the stock path reads the patched APK, but through neither of them (e.g. another VFS provider)
# The same checks Morphe Manager uses, NoMount first: with NoMount, Morphe lifts any bind mount.
mc_state() { # <dir> <pkg>
  d=$1; pkg=$2
  [ -f "$d/disable" ] && { echo disabled; return; }
  stock="$(mc_stock_path "$pkg")"
  [ -n "$stock" ] || { echo missing; return; }
  if [ -n "$MC_NM" ] && "$MC_NM" rule list 2>/dev/null | grep -qF "$stock"; then echo nomount; return; fi
  if grep -qF " $stock " "$MOUNTINFO" 2>/dev/null; then echo standard; return; fi
  if [ -f "$d/$pkg.apk" ] && [ -f "$stock" ] &&
     [ "$(stat -c %s "$stock" 2>/dev/null)" = "$(stat -c %s "$d/$pkg.apk" 2>/dev/null)" ]; then
    echo other; return
  fi
  echo notmounted
}

# What Morphe was told to use for this app: nomount-only (never falls back to a bind mount) or auto
mc_mode() { [ "$(cat "$1/nomount-only" 2>/dev/null)" = 1 ] && echo nomount-only || echo auto; }

# NoMount driver version as "22 (605)", empty when there is none
mc_nm_version() { [ -n "$MC_NM" ] && "$MC_NM" version 2>/dev/null | head -n 1; }

# Morphe's own reason, from the boot log of its module
mc_reason() { sed -n 's/^Not mounting: //p' "$1/log.txt" 2>/dev/null | tail -n 1; }

# One line per app, tab separated: id pkg label version enabled(1/0) card(shown/hidden) state reason mode
mc_list() {
  MC_NM="$(mc_nm)"
  for d in $(mc_dirs); do
    id=${d##*/}; pkg=${id%-morphe}
    label="$(mc_prop "$d" name)"; label=${label% Morphe}; [ -n "$label" ] || label=$pkg
    ver="$(mc_prop "$d" version)"
    en=1; [ -f "$d/disable" ] && en=0
    card=hidden; [ -f "$d/module.prop" ] && card=shown
    st="$(mc_state "$d" "$pkg")"
    rs=""; [ "$st" = notmounted ] && rs="$(mc_reason "$d" | tr '\t' ' ')"
    printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$id" "$pkg" "$label" "$ver" "$en" "$card" "$st" "$rs" "$(mc_mode "$d")"
  done
}

mc_set_desc() {
  txt="$(printf '%s' "$1" | tr '|\n' '/ ')"   # '|' is the sed delimiter
  sed -i "s|^description=.*|description=$txt|" "$MC_MODDIR/module.prop" 2>/dev/null
}

# Writes the status card text (the module's description) and prints it.
mc_update_status() {
  total=0; on=0; nm=0; std=0; oth=0; off=0; dis=0
  for st in $(mc_list | cut -f7); do
    total=$((total + 1))
    case "$st" in
      nomount)  on=$((on + 1)); nm=$((nm + 1)) ;;
      standard) on=$((on + 1)); std=$((std + 1)) ;;
      other)    on=$((on + 1)); oth=$((oth + 1)) ;;
      disabled) dis=$((dis + 1)) ;;
      *) off=$((off + 1)) ;;
    esac
  done
  if [ "$total" -eq 0 ]; then
    s="📦 No Morphe root-mounted apps yet"
  else
    s="📦 $on of $total Morphe apps root mounted"
    t=""
    [ "$nm" -gt 0 ] && t="$nm NoMount"
    [ "$std" -gt 0 ] && t="${t:+$t, }$std standard"
    [ "$oth" -gt 0 ] && t="${t:+$t, }$oth other"
    [ -n "$t" ] && s="$s ($t)"
    [ "$off" -gt 0 ] && s="$s · ⚠️ $off not mounted"
    [ "$dis" -gt 0 ] && s="$s · ⏸️ $dis disabled"
    [ -f "$SHOW_ALL" ] && s="$s · cards shown"
  fi
  n="$(head -n 1 "$UPD_NOTE" 2>/dev/null)"
  [ -n "$n" ] && s="$s · $n"
  mc_set_desc "$s"
  echo "$s"
}

# Stops the running service loop of this module (any copy, old or new files).
mc_stop_loop() {
  for c in $(grep -lF "$MC_ID/service.sh" /proc/[0-9]*/cmdline 2>/dev/null); do
    pid="${c#/proc/}"; pid="${pid%/cmdline}"
    [ "$pid" = "$$" ] && continue
    kill "$pid" 2>/dev/null
  done
}
