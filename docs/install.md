# Install

[English](install.md) | [简体中文](zh-CN/install.md) | [Bahasa Indonesia](id/install.md)

## First install

1. Patch your apps in Morphe with the **Root mount** install type. The container works with apps patched before or after it is installed.
2. Download `Morphe-Container-<version>.zip` from [Releases](https://github.com/Najip/Morphe-Container/releases) and flash it in KernelSU, APatch or Magisk.
3. The installer hides the Morphe cards right away and prints how many it contained.
4. Reboot once. The service loop and the status card start at boot.

The Morphe modules are **not moved**. They stay in `/data/adb/modules/<package>-morphe`, where Morphe Manager looks for them.

## Updates

Open the WebUI, **Settings > Updates**:

| Channel | What you get |
| --- | --- |
| Release | Full releases only. The default. |
| Pre-release | The newest release or pre-release (`vX.Y.Z-pre.N`). |
| Canary (CI) | The rolling build of every push to `main`. May be broken. |

**Check for updates** asks GitHub (two requests, no login). With **Check when the WebUI opens** on, a found update also shows on the module card (`⬆️ Update: vX.Y.Z (Release)`).

**Update to vX.Y.Z** downloads the zip, only from this repository's releases, and compares its SHA-256 with the one GitHub publishes. It then checks that the zip is this module and installs it with your root manager's own installer:

- KernelSU with the hot install API: live at once, the service loop restarts on the new files.
- Other managers, with the module already installed: the files are copied over the live module, live at once.
- Otherwise: finished at the next reboot (the WebUI offers a Reboot button).

The KernelSU manager also offers updates itself through `updateJson` (full releases only).

## Uninstall

Remove the module in your root manager and reboot. `uninstall.sh` gives every Morphe app its own card back and deletes `/data/adb/morphe-container`. Disabling the module does the same for the cards within 10 seconds, and keeps your settings.

## Build it yourself

```sh
git clone https://github.com/Najip/Morphe-Container
cd Morphe-Container
./build.sh        # runs the tests, then builds Morphe-Container-<version>.zip
```

`bin/dl.jar` (the downloader) needs a JDK and Android build-tools (`d8`). Without them the zip is built without it, and updates download with curl or the root manager's busybox instead.
