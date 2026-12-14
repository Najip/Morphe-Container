#!/bin/sh
# The updater only takes zips of this module from its own GitHub releases.
set -u
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
ok() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fail=1; fi; }
export MC_TEST_ADB="$T/adb" MC_TEST_TMP="$T/tmp"
mkdir -p "$T/adb" "$T/tmp"
U=module/selfupdate.sh
ok "foreign host refused" 'sh $U fetch https://example.com/x.zip | grep -q UPD_RESULT=badurl'
ok "other repo refused" 'sh $U fetch https://github.com/Evil/Morphe-Container/releases/download/v1/x.zip | grep -q UPD_RESULT=badurl'
ok "shell characters refused" "sh \$U fetch 'https://github.com/Najip/Morphe-Container/releases/download/v1/a;rm.zip' | grep -q UPD_RESULT=badurl"
# install checks the zip is this module
mkdir -p "$T/z"; echo 'id=something-else' > "$T/z/module.prop"; (cd "$T/z" && zip -q ../bad.zip module.prop)
ok "other module zip refused" 'sh $U install "$T/bad.zip" | grep -q UPD_RESULT=badzip'
echo 'id=morphe-container' > "$T/z/module.prop"; (cd "$T/z" && zip -q ../good.zip module.prop)
export MC_TEST_MANAGER="true"
ok "own zip installs with the manager" 'sh $U install "$T/good.zip" | grep -q UPD_RESULT=ok'
# the download lives under the module's own data folder, not in /data/local/tmp
D="$T/adb/morphe-container/tmp"; mkdir -p "$D"; cp "$T/good.zip" "$D/update.zip"
ok "download folder is under the module's data" '(unset MC_TEST_TMP; sh $U install | grep -q UPD_RESULT=ok)'
ok "the download is removed after the install" '[ ! -e "$D/update.zip" ]'
exit $fail
