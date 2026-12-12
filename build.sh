#!/bin/sh
# Local build: ./build.sh  ->  Morphe-Container-<version>.zip (same layout CI builds)
set -e
cd "$(dirname "$0")"
for t in tests/*.test.js; do node "$t"; done
for t in tests/*.test.sh; do sh "$t"; done
sh .github/scripts/build_dl.sh || echo "note: no Android build-tools here, the zip is built without bin/dl.jar (downloads then fall back to curl / busybox wget)"
ver=$(sed -n 's/^version=//p' module/module.prop)
out="Morphe-Container-${ver}.zip"
rm -f "$out"
chmod 755 module/*.sh module/META-INF/com/google/android/update-binary
(cd module && zip -r9 "../$out" . -x '*.DS_Store')
echo "Built $out"
