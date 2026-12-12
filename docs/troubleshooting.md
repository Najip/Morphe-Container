# Troubleshooting

[English](troubleshooting.md) | [简体中文](zh-CN/troubleshooting.md) | [Bahasa Indonesia](id/troubleshooting.md)

| Code | What you see | Why | What to do |
| --- | --- | --- | --- |
| MC-01 | A Morphe card is back in the module list | Morphe just installed or updated that app and wrote a fresh `module.prop` | Wait 10 s and refresh the list. If it stays: the service loop is not running (first install without a reboot, or the container is disabled). Reboot once. |
| MC-02 | **Not mounted**, with a reason | Morphe's own boot script could not mount it; the reason is Morphe's | Usually a store update replaced the app's version: open Morphe and restore or repatch it. Read **Log** for details. |
| MC-03 | **App not installed** | Android has no app with that package for this user | Reinstall through Morphe, or remove the app in Morphe. |
| MC-04 | Card says `⏳ Checking Morphe mounts...` for minutes | Morphe's scripts wait up to 3 min per app for the package manager | Wait. If it never changes, open the WebUI (it recounts) and report it. |
| MC-05 | Mount type **Other provider** | The app reads the patched APK, but through neither NoMount nor a bind mount | Usually fine (another VFS module redirects it). Check that only one root install of the app exists. |
| MC-06 | **Not mounted**, mode *NoMount only* | Morphe is set to NoMount only and NoMount is missing or too old (Morphe needs protocol 22+) | Install or update NoMount, or turn NoMount only off in Morphe and remount. |
| MC-07 | **Check failed (http 403)** | GitHub's limit for requests without login (60 per hour per IP) | Try again later, or on another network. |
| MC-08 | **Update failed: checksum mismatch** | The download is not the file GitHub published | Try again; the bad file was deleted. If it repeats, report it. |
| MC-09 | **Update failed: nodownloader / nodownload** | No working downloader, or no network | Check the network. The zip can always be flashed by hand from Releases. |
| MC-10 | All Morphe cards came back | The container was disabled or removed, or the master switch is off | Expected. Turn the switch on, or enable the container again. |

Still stuck? **Settings > Report issue** opens a GitHub issue with your device, root manager, module version and mount engine filled in. Problems with patching itself go to [Morphe](https://github.com/MorpheApp/morphe-manager/issues).
