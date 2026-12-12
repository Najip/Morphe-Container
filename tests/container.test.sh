#!/bin/sh
# Hiding, showing and status of Morphe module folders, on a fake /data/adb.
set -u
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
ok() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fail=1; fi; }

export MC_TEST_ADB="$T/adb" MC_TEST_MOUNTINFO="$T/mountinfo"
M="$MC_TEST_ADB/modules"
mkdir -p "$M/morphe-container" "$M/com.a.b-morphe" "$M/com.c.d-morphe" "$M/other"
cp module/*.sh module/module.prop "$M/morphe-container/"
printf 'id=com.a.b-morphe\nname=Video Morphe\nversion=20.1\ndescription=x\n' > "$M/com.a.b-morphe/module.prop"
printf 'id=com.c.d-morphe\nname=Music Morphe\nversion=8.1\ndescription=x\n' > "$M/com.c.d-morphe/module.prop"
echo "Not mounting: the app was not found" > "$M/com.c.d-morphe/log.txt"
echo 'id=other' > "$M/other/module.prop"
: > "$T/mountinfo"
MC="$M/morphe-container/mc.sh"

sh "$M/morphe-container/post-fs-data.sh"
ok "boot hides Morphe cards" '[ ! -f "$M/com.a.b-morphe/module.prop" ] && [ -f "$M/com.a.b-morphe/module.prop.hidden" ]'
ok "other modules untouched" '[ -f "$M/other/module.prop" ]'
ok "own card stays" '[ -f "$M/morphe-container/module.prop" ]'

sh "$MC" card com.c.d-morphe shown
ok "one card shown on request" '[ -f "$M/com.c.d-morphe/module.prop" ] && [ ! -f "$M/com.a.b-morphe/module.prop" ]'

# Morphe updates an app: a fresh module.prop next to the hidden one; the next pass hides it and keeps the fresh one
printf 'id=com.a.b-morphe\nname=Video Morphe\nversion=20.2\n' > "$M/com.a.b-morphe/module.prop"
sh "$MC" apply
ok "fresh module.prop from Morphe hidden again" '[ ! -f "$M/com.a.b-morphe/module.prop" ] && grep -q 20.2 "$M/com.a.b-morphe/module.prop.hidden"'

# mount types
STOCK="$T/base.apk"; echo stock > "$STOCK"
export MC_TEST_STOCK="$STOCK"
printf '36 25 254:5 /app/x.apk %s rw - ext4 x rw\n' "$STOCK" > "$T/mountinfo"
ok "bind mount = standard" '[ "$(sh "$MC" list | grep com.a.b | cut -f7)" = standard ]'
: > "$T/mountinfo"
mkdir -p "$M/nomount/bin"; printf '#!/bin/sh\ncase "$1" in version) echo "22 (605)";; rule) echo "%s -> /x";; esac\n' "$STOCK" > "$M/nomount/bin/nm"; chmod 755 "$M/nomount/bin/nm"
ok "NoMount rule = nomount" '[ "$(sh "$MC" list | grep com.a.b | cut -f7)" = nomount ]'
ok "engine shows NoMount version" 'sh "$MC" engine | grep -q "version=22 (605)"'
rm -rf "$M/nomount"
ok "nothing = notmounted with Morphe reason" 'sh "$MC" list | grep com.c.d | cut -f7,8 | grep -q "notmounted	the app was not found"'
echo 1 > "$M/com.a.b-morphe/nomount-only"
ok "NoMount only mode read" '[ "$(sh "$MC" list | grep com.a.b | cut -f9)" = nomount-only ]'

sh "$MC" enable com.a.b-morphe 0
ok "disable at boot" '[ -f "$M/com.a.b-morphe/disable" ] && [ "$(sh "$MC" list | grep com.a.b | cut -f7)" = disabled ]'
ok "status card counts" 'grep -q "^description=📦 0 of 2 Morphe apps root mounted · ⚠️ 1 not mounted · ⏸️ 1 disabled" "$M/morphe-container/module.prop"'
sh "$MC" enable com.a.b-morphe 1

printf '36 25 254:5 /app/x.apk %s rw - ext4 x rw\n' "$STOCK" > "$T/mountinfo"
sh "$MC" status >/dev/null
ok "status card shows mount type" 'grep -q "2 of 2 Morphe apps root mounted (2 standard)" "$M/morphe-container/module.prop"'
sh "$MC" note "⬆️ Update: v9.9.9 (Release)"
ok "update note on the card" 'grep -q "v9.9.9" "$M/morphe-container/module.prop"'

ok "bad id refused" '! sh "$MC" card "../x" shown 2>/dev/null'
ok "id with dots refused" '! sh "$MC" enable "a..b-morphe" 0 2>/dev/null'

sh "$MC" show-all 1
ok "show all brings every card back" '[ -f "$M/com.a.b-morphe/module.prop" ] && [ -f "$M/com.c.d-morphe/module.prop" ]'
sh "$MC" show-all 0
sh "$M/morphe-container/uninstall.sh"
ok "uninstall restores every card" '[ -f "$M/com.a.b-morphe/module.prop" ] && [ -f "$M/com.c.d-morphe/module.prop" ] && [ ! -e "$M/com.a.b-morphe/module.prop.hidden" ]'
ok "uninstall removes its data" '[ ! -d "$MC_TEST_ADB/morphe-container" ]'
exit $fail
