# WebUI

[English](webui.md) | [简体中文](zh-CN/webui.md) | [Bahasa Indonesia](id/webui.md)

Open it from the module card (the WebUI button) in KernelSU, APatch, MMRL, WebUI X or KsuWebUI.

## Apps tab

![Apps tab](images/apps.png)

- **Summary:** how many Morphe apps there are, how many are mounted (split into NoMount and standard), not mounted and off at boot.
- **Mount engine:** whether NoMount is on the phone, with its version (`22 (605)`). With NoMount, Morphe redirects the APK in the kernel and nothing shows in the mount table. Without it, Morphe bind mounts the APK (standard).
- **Contain Morphe cards:** the master switch. Off brings every Morphe card back to the module list.
- **One card per app:**
  - status: *Mounted*, *Not mounted* (with Morphe's own reason, e.g. a store update replaced the version), *App not installed*, *Off at boot*
  - **Mount type:** *NoMount*, *Standard* or *Other provider* (see [How it works](technical.md#mount-type))
  - *NoMount only*: set in Morphe; the app never falls back to a bind mount
  - **Mount at boot:** the same as the switch on the app's own card (creates or removes its `disable` file; applies at the next boot)
  - **Show its own card:** puts just this app's card back in the module list
  - **Open app**, and **Log** (Morphe's boot log for this app: `log.txt` and `post-fs-data.log`)

To remount, update or remove an app, use Morphe Manager as usual. The container picks up the change by itself.

## Settings tab

![Settings tab](images/settings.png)

- **Language:** System, English, 简体中文, Bahasa Indonesia.
- **Theme:** System, Light, Dark, AMOLED (pure black).
- **Updates:** channel, installed and latest version, check and install. See [Install](install.md#updates).
- **Help:** these docs, **Report issue** (opens a GitHub issue with your device, root manager, module version and mount engine filled in), the repository and the Morphe website.

Choices are saved in the WebUI and in `/data/adb/morphe-container/webui_prefs`, so they survive a cleared WebView.

## Status card and Action button

The module's own card text is its status, refreshed by the service loop:

```
📦 3 of 4 Morphe apps root mounted (2 NoMount, 1 standard) · ⚠️ 1 not mounted
```

Other parts that can show: `⏸️ N disabled`, `cards shown` (master switch off), `⬆️ Update: vX.Y.Z (Release)`.
Right after boot it reads `⏳ Checking Morphe mounts...` while Morphe's own scripts wait for the apps (up to 3 minutes).

The **Action** button prints the same line, the mount engine, and one line per app.
