# Morphe Container

[English](README.md) | [简体中文](README.zh-CN.md) | [Bahasa Indonesia](README.id.md)

<img src="module/webroot/logo.png" width="96" align="right" alt="">

A KernelSU / APatch / Magisk module that puts every [Morphe](https://morphe.software) root-mounted app into **one module card**.

Each app you patch in Morphe with **root mount** gets its own module (`<package>-morphe`), so the module list fills up with cards. Morphe Container hides those cards, without moving or changing them. Morphe Manager stays in full control: patching, updating, remounting, unmounting and removing all keep working as before.

<p>
<img src="docs/images/apps.png" width="260" alt="Apps tab">
<img src="docs/images/settings.png" width="260" alt="Settings tab">
</p>

## Features

- **One card.** The Morphe app cards are hidden; this module's card says how many are mounted, e.g. `📦 3 of 4 Morphe apps root mounted (2 NoMount, 1 standard) · ⚠️ 1 not mounted`.
- **Mount type per app.** NoMount (kernel redirect, nothing in the mount table), standard (bind mount) or another provider, plus Morphe's "NoMount only" setting and the NoMount version on the phone.
- **Picks up new apps by itself.** An app you patch or update in Morphe is contained within about 10 seconds, no reboot.
- **WebUI.** Status and Morphe's own "not mounted" reason per app, mount at boot on/off, show one app's own card again, open the app, read its mount log.
- **Settings.** English, 简体中文 and Bahasa Indonesia (or follow the system), System / Light / Dark / AMOLED themes.
- **Updater.** Release, Pre-release and Canary channels, checked on GitHub, installed hot with your root manager (no reboot on KernelSU).
- **Nothing lost.** Disable or remove the container and every Morphe card comes back.

## Quick start

1. Patch apps in Morphe with the **Root mount** install type, as usual.
2. Flash `Morphe-Container-<version>.zip` from [Releases](https://github.com/Najip/Morphe-Container/releases) in KernelSU, APatch or Magisk.
3. Reboot once after the first install. Later updates install hot.
4. Open the module's WebUI to see and manage your apps. The Action button prints the same status as text.

Found a problem? In the WebUI open **Settings > Report issue**.

## Docs

| Page | What is in it |
| --- | --- |
| [Install](docs/install.md) | Install, update channels, uninstall, what happens to the Morphe cards |
| [WebUI](docs/webui.md) | Apps and Settings tabs, the status card, the Action button |
| [How it works](docs/technical.md) | Why Morphe keeps working, mount type detection, the service loop, files |
| [Troubleshooting](docs/troubleshooting.md) | MC-xx codes, what they mean and what to do |

## Compatibility

- Root: KernelSU (official, Next, SukiSU and other forks), APatch, Magisk. Hot install needs a KernelSU with the hot install API; elsewhere updates are copied in place, or wait for a reboot.
- WebUI: KernelSU and forks, APatch, MMRL, WebUI X, KsuWebUI.
- Morphe Manager with root mount modules named `<package>-morphe` (current Morphe). Root installs of ReVanced Manager are not touched.
- NoMount is optional; without it Morphe uses bind mounts and the container shows them as standard.

## Credits

- [Morphe](https://github.com/MorpheApp) for Morphe Manager and its root mount modules. Morphe Container is not part of the Morphe project; it only hides and reads their cards.
- The shared WebUI look, updater and downloader come from my [OhMyKeymint-webui-addon](https://github.com/Najip/OhMyKeymint-webui-addon) and [RKP-Mfr-Auto-Match](https://github.com/Najip/RKP-Mfr-Auto-Match).

## License

[GPL-3.0](LICENSE)
