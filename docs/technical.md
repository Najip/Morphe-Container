# How it works

[English](technical.md) | [简体中文](zh-CN/technical.md) | [Bahasa Indonesia](id/technical.md)

## Why hiding is safe

Morphe Manager's root installer (`RootInstaller.kt` in [morphe-manager](https://github.com/MorpheApp/morphe-manager)) keeps one module per app at `/data/adb/modules/<package>-morphe`:

| File | Used by |
| --- | --- |
| `<package>.apk`, `<package>-stock.apk`, stock splits | the boot scripts mount these; Morphe tests them to know the app is root-installed (`hasModuleCopies`) |
| `post-fs-data.sh`, `service.sh`, `action.sh` | run by the root manager at boot; `service.sh` mounts the patched APK and watches for framework restarts |
| `stock-paths.txt`, `nomount-only`, `tw_config` | read by those scripts (and by Treat Wheel) |
| `module.prop` | **only written**: Morphe `sed`s the status line into `description=` and ignores the error |
| `log.txt`, `post-fs-data.log` | boot logs written by the scripts |

The root manager side (KernelSU `ksud`, `module.rs`):

- `foreach_module` runs `post-fs-data.sh` / `service.sh` for **every folder** in `/data/adb/modules` that has no `disable` or `remove` file. It does not look at `module.prop`.
- `list_module`, which feeds the manager's module list, **skips a folder without `module.prop`**.

So renaming `module.prop` to `module.prop.hidden` removes the card and nothing else. Mounting at boot, the framework-restart watcher, Morphe's mount / unmount / update / restore, and its `rm -rf` on uninstall all work the same. The only thing lost while a card is hidden is Morphe's status line, and the container works that out itself (below).

When Morphe installs or updates an app it writes a fresh `module.prop`. The container hides it again, and a stale `module.prop.hidden` beside a fresh `module.prop` is dropped so Morphe's newest copy always wins.

## Mount type

For each app the container finds the stock APK path (`cmd package path`, preferring `/data/app/`) and checks, in Morphe's own order:

1. **NoMount:** a NoMount CLI (`/data/adb/modules/nomount/bin/nm`, `/data/adb/ksu/bin/nm`, `/data/adb/ap/bin/nm`) is there and `nm rule list` has a rule for the stock path. The kernel redirects the path to the patched APK for every UID except `system_server`; nothing shows in the mount table. When NoMount works, Morphe lifts any bind mount, which is why it is checked first.
2. **Standard:** the stock path is a mount point in init's mount namespace (`/proc/1/mountinfo`): a bind mount of the patched APK.
3. **Other provider:** neither, yet the stock path has the size of the patched APK (Morphe's last check in `isAppMounted`), e.g. another VFS redirect.
4. Otherwise **not mounted**. The reason is the last `Not mounting:` line of the app's `log.txt`, written by Morphe's `service.sh`.

`nomount-only` = `1` means Morphe was set to NoMount only: no bind mount fallback, so without NoMount the app stays unmounted.

## Lifecycle

| When | Script | What |
| --- | --- | --- |
| install | `customize.sh` | hides the cards at once; hot install where possible |
| post-fs-data | `post-fs-data.sh` | hides the cards before the manager can list them (renames only, never blocks boot) |
| late start | `service.sh` | waits for `sys.boot_completed`, then loops every 10 s: hide new cards, recount when something changed (app list, Morphe boot logs, `disable` files, settings, update note) and every 5 min |
| hot install | `mc_hot.sh` | stops the old loop, starts it on the new files, refreshes the card |
| disabled / removed | `service.sh` | sees `disable` / `remove` within 10 s, gives every card back and stops |
| uninstall | `uninstall.sh` | gives every card back, deletes `/data/adb/morphe-container` |

The loop costs one `ls`/`stat` pass every 10 s. `cmd package path` (the slow part) only runs when something changed.

## Files

`/data/adb/morphe-container` (mode 700):

| File | Meaning |
| --- | --- |
| `shown.list` | module ids whose own card stays visible |
| `show_all` | exists while the master switch is off |
| `webui_prefs` | language, theme, update channel, auto check |
| `self_update.note` | the update line on the status card |
| `update.progress`, `update.log`, `install_state` | the last update: live progress, installer output, hot or reboot |

## Commands

`sh /data/adb/modules/morphe-container/mc.sh <command>` is what the WebUI calls; it works from a root shell too:

| Command | Does |
| --- | --- |
| `list` | one tab-separated line per app: id, package, label, version, enabled, card, state, reason, mode |
| `status` | recounts and writes the status card |
| `engine` | NoMount CLI and version |
| `show-all 1\|0` | master switch off / on |
| `card <id> shown\|hidden` | one app's own card |
| `enable <id> 1\|0` | mount at boot |
| `open <id>`, `log <id>` | open the app, print its Morphe logs |

Ids are checked (`<package>-morphe`, letters, digits, `.` `_` `-` only, the folder must exist) before anything is touched.

## Updater

`selfupdate.sh` is the updater of OhMyKeymint-webui-addon, cut down to this module. It accepts only `https://github.com/Najip/Morphe-Container/releases/download/…` zips, downloads with `bin/dl.jar` (a small Java downloader run through `app_process`, using Android's own TLS), then curl, then the root manager's busybox `wget`. It compares the SHA-256 with GitHub's `digest`, checks `id=morphe-container`, and installs with `ksud module install`, `apd module install` or `magisk --install-module`.

Versioning and CI are the same as in the other two modules: `base_version.sh` (one patch above the newest release), a time-based `versionCode`, a rolling `canary` release for every push to `main`, and `update.json` written on full releases.
