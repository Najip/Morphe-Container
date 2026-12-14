#!/system/bin/sh
# Updates Morphe Container from one of its own GitHub release zips. Used by the WebUI (Settings > Updates).
# Usage: sh selfupdate.sh fetch <https url of the release zip> [sha256 from GitHub] | install [zip] | tools | sha <file>
#   fetch   downloads the zip (only from this module's own GitHub releases) and checks it is this module
#   install runs the root manager's own installer on it (KernelSU, APatch or Magisk)
# Prints UPD_RESULT=... lines (after install also UPD_APPLY=hot|reboot). Live progress goes to update.progress,
# the installer's own output to update.log, both in /data/adb/morphe-container.
# The downloader chain and checksum check are the same as in OhMyKeymint-webui-addon and RKP-Mfr-Auto-Match.
ADB="${MC_TEST_ADB:-/data/adb}"
HOME_DIR="$ADB/morphe-container"
# The download goes under the module's own data folder, which only root can enter. It used to go to /data/local/tmp,
# where an app can ask whether a file with a known name exists; OLD_ZIP is that old place, cleared at each download.
TMPD="${MC_TEST_TMP:-$HOME_DIR/tmp}"
LIVE="$ADB/modules/morphe-container"
ZIP="$TMPD/update.zip"
OLD_ZIP=/data/local/tmp/morphe_container_update.zip
LOG="$HOME_DIR/update.log"
PROG="$HOME_DIR/update.progress"
BASE="https://github.com/Najip/Morphe-Container/releases/download/"
OURS_TXT="Morphe Container (id morphe-container)"
mkdir -p "$HOME_DIR" 2>/dev/null && chmod 700 "$HOME_DIR" 2>/dev/null

# Downloader. Stock Android has no curl or wget for shell scripts, so the first choice is our own tiny downloader
# (bin/dl.jar, source in tools/dl): it runs with Android's app_process and uses the phone's own HTTPS stack and
# certificates. Then curl, then the busybox of the root manager (KernelSU, APatch, Magisk) and a wget on the PATH.
# On failure DL_ERR says what each one answered.
DL_JAR="${DL_JAR:-${0%/*}/bin/dl.jar}"
DL_APP="${DL_APP:-/system/bin/app_process}"
dl_tools() {
  [ -f "$DL_JAR" ] && [ -x "$DL_APP" ] && echo dex
  command -v curl >/dev/null 2>&1 && echo curl
  for _b in /data/adb/ksu/bin/busybox /data/adb/ap/bin/busybox /data/adb/magisk/busybox $(command -v busybox 2>/dev/null); do
    [ -x "$_b" ] && echo "$_b"
  done
  command -v wget >/dev/null 2>&1 && echo wget
}
dl_get() {  # url out [accept]: 0 when the file arrived and is not empty
  DL_ERR=""
  for _t in $(dl_tools); do
    rm -f "$2"
    [ -n "$DL_LOG" ] && echo "  trying ${_t##*/}..." >> "$DL_LOG"
    case "$_t" in
      dex)  _e=$(CLASSPATH="$DL_JAR" "$DL_APP" /system/bin najip.dl.Main "$1" "$2" "${3:-*/*}" 2>&1)
            # A name lookup can fail once (network just woke up or switched): wait 2 s and try once more.
            if [ ! -s "$2" ] && printf '%s' "$_e" | grep -q 'UnknownHostException'; then
              [ -n "$DL_LOG" ] && echo "  dex: name lookup failed, trying again in 2 s..." >> "$DL_LOG"
              sleep 2; rm -f "$2"
              _e=$(CLASSPATH="$DL_JAR" "$DL_APP" /system/bin najip.dl.Main "$1" "$2" "${3:-*/*}" 2>&1)
            fi ;;
      curl) _e=$(curl -fsSL --connect-timeout 15 --max-time 180 ${3:+-H "Accept: $3"} -o "$2" "$1" 2>&1) ;;
      wget) _e=$(wget -q -T 30 -O "$2" "$1" 2>&1) ;;
      *)    _e=$("$_t" wget -q -T 30 -O "$2" "$1" 2>&1) ;;
    esac
    [ -s "$2" ] && { [ -n "$DL_LOG" ] && echo "  ${_t##*/}: ok" >> "$DL_LOG"; return 0; }
    DL_ERR="$DL_ERR${DL_ERR:+; }${_t##*/}: $(printf '%s' "$_e" | grep -v '^DL_OK' | tail -n 1 | cut -c1-80)"
    [ -n "$DL_LOG" ] && echo "  ${_t##*/} failed: $(printf '%s' "$_e" | grep -v '^DL_OK' | tail -n 1 | cut -c1-120)" >> "$DL_LOG"
  done
  rm -f "$2"; [ -n "$DL_ERR" ] || DL_ERR="no downloader"; return 1
}

# SHA-256 of a file (toybox or the root manager's busybox), empty when no tool is there.
sha_of() {
  for _s in sha256sum /data/adb/ksu/bin/busybox /data/adb/ap/bin/busybox /data/adb/magisk/busybox; do
    case "$_s" in sha256sum) command -v sha256sum >/dev/null 2>&1 || continue; _h=$(sha256sum "$1" 2>/dev/null) ;;
      *) [ -x "$_s" ] || continue; _h=$("$_s" sha256sum "$1" 2>/dev/null) ;; esac
    _h=${_h%% *}; [ ${#_h} -eq 64 ] && { echo "$_h"; return 0; }
  done
  return 1
}

is_ours() {
  [ -f "$1" ] || return 1
  unzip -p "$1" module.prop 2>/dev/null | tr -d '\r' | grep -q '^id=morphe-container$'
}

manager() {
  if [ -n "$MC_TEST_MANAGER" ]; then echo "$MC_TEST_MANAGER"; return; fi
  for k in /data/adb/ksud /data/adb/ksu/bin/ksud; do [ -x "$k" ] && { echo "$k module install"; return; }; done
  for a in /data/adb/apd /data/adb/ap/bin/apd; do [ -x "$a" ] && { echo "$a module install"; return; }; done
  command -v magisk >/dev/null 2>&1 && echo "magisk --install-module"
}

fetch() {
  case "$1" in "$BASE"*.zip) ;; *) echo "UPD_RESULT=badurl"; return 1 ;; esac
  case "$1" in *[!A-Za-z0-9._/:+-]*) echo "UPD_RESULT=badurl"; return 1 ;; esac
  rm -f "$ZIP" "$ZIP.part"; mkdir -p "$HOME_DIR" "$TMPD"; chmod 700 "$TMPD" 2>/dev/null
  [ -n "$MC_TEST_TMP" ] || rm -f "$OLD_ZIP" "$OLD_ZIP.part"
  { echo "- Downloading ${1##*/}"; echo "  from ${1%/*}"; } > "$PROG"
  [ -n "$(dl_tools)" ] || { echo "! No downloader found on this phone" >> "$PROG"; echo "UPD_RESULT=nodownloader"; return 1; }
  DL_LOG="$PROG"
  dl_get "$1" "$ZIP" || { rm -f "$ZIP"; echo "! Download failed" >> "$PROG"; echo "UPD_DETAIL=$DL_ERR"; echo "UPD_RESULT=nodownload"; return 1; }
  echo "- Downloaded $(wc -c < "$ZIP" 2>/dev/null | tr -d ' ') bytes" >> "$PROG"
  # Compare with the SHA-256 GitHub publishes for this file (passed in by the WebUI), when there is one.
  want=$(printf '%s' "$2" | sed 's/^sha256://' | tr 'A-F' 'a-f')
  if [ ${#want} -eq 64 ] && [ -z "$(printf '%s' "$want" | tr -d '0-9a-f')" ]; then
    got=$(sha_of "$ZIP")
    if [ -z "$got" ]; then echo "  (no sha256sum on this phone: checksum not checked)" >> "$PROG"
    elif [ "$got" = "$want" ]; then echo "- SHA-256 matches GitHub: ${got%"${got#????????????????}"}..." >> "$PROG"
    else
      rm -f "$ZIP"
      { echo "! SHA-256 does not match GitHub, the file was deleted"; echo "  GitHub:     $want"; echo "  downloaded: $got"; } >> "$PROG"
      echo "UPD_DETAIL=checksum mismatch"; echo "UPD_RESULT=badhash"; return 1
    fi
  fi
  is_ours "$ZIP" || { rm -f "$ZIP"; echo "! The file is not $OURS_TXT (wrong or damaged zip)" >> "$PROG"; echo "UPD_RESULT=badzip"; return 1; }
  echo "- Checked: it is $OURS_TXT" >> "$PROG"
  echo "UPD_ZIP=$ZIP"; echo "UPD_RESULT=ok"
}

install_zip() {
  z="${1:-$ZIP}"
  is_ours "$z" || { echo "! The file is not $OURS_TXT" >> "$PROG"; echo "UPD_RESULT=badzip"; return 1; }
  m=$(manager); [ -n "$m" ] || { echo "! No root manager installer found (KernelSU, APatch or Magisk)" >> "$PROG"; echo "UPD_RESULT=nomanager"; return 1; }
  mkdir -p "$HOME_DIR" && chmod 700 "$HOME_DIR"
  rm -f "$HOME_DIR/install_state" "$HOME_DIR/update.rc"
  echo "- Installing with ${m%% *}" >> "$PROG"
  { $m "$z" 2>&1; echo $? > "$HOME_DIR/update.rc"; } | tee "$LOG" >> "$PROG"
  rc=$(cat "$HOME_DIR/update.rc" 2>/dev/null); rm -f "$HOME_DIR/update.rc"; [ -n "$rc" ] || rc=1
  [ "$z" = "$ZIP" ] && rm -f "$ZIP"
  if [ "$rc" -eq 0 ]; then
    st=$(cat "$HOME_DIR/install_state" 2>/dev/null)
    case "$st" in hot|reboot) ;; *) if [ -f "$LIVE/update" ]; then st=reboot; else st=hot; fi ;; esac
    if [ "$st" = hot ]; then
      # KernelSU finishes a hot install after the installer: wait for its swap so closing the page cannot cut it off
      n=0
      while { [ -f "$LIVE/update" ] || [ -d "$ADB/modules_update/morphe-container" ]; } && [ "$n" -lt 20 ]; do sleep 1; n=$((n + 1)); done
      echo "- Done: live now, no reboot needed" >> "$PROG"
    else echo "- Done: reboot to finish" >> "$PROG"; fi
    echo "UPD_APPLY=$st"; echo "UPD_RESULT=ok"
  else echo "! The installer failed (exit code $rc), see the lines above" >> "$PROG"; echo "UPD_RESULT=failed"; return 1; fi
}

case "$1" in
  fetch)   fetch "$2" "$3" ;;
  install) install_zip "$2" ;;
  tools)   dl_tools ;;
  sha)     sha_of "$2" ;;
  *)       echo "usage: selfupdate.sh fetch <url> [sha256] | install [zip] | tools | sha <file>" ;;
esac
exit 0
