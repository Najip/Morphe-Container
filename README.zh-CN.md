<p align="center">
  <img src="module/webroot/logo.png" width="128" alt="Morphe Container">
</p>

<h1 align="center">Morphe Container</h1>

<p align="center">
  <a href="https://github.com/Najip/Morphe-Container/releases"><img src="https://img.shields.io/github/v/release/Najip/Morphe-Container?include_prereleases&label=release" alt="release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Najip/Morphe-Container" alt="license"></a>
  <img src="https://img.shields.io/badge/root-KernelSU%20%7C%20APatch%20%7C%20Magisk-3d85f8" alt="root">
</p>

<p align="center"><a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.id.md">Bahasa Indonesia</a></p>

一个 KernelSU / APatch / Magisk 模块，把所有 [Morphe](https://morphe.software) root 挂载的应用收进**一张模块卡片**。

你在 Morphe 中用 **root 挂载** 修补的每个应用都会有自己的模块（`<包名>-morphe`），模块列表因此堆满卡片。Morphe Container 隐藏这些卡片，但不移动也不修改它们。Morphe Manager 仍然完全掌控：修补、更新、重新挂载、卸载挂载和移除都和以前一样。

<table align="center">
  <tr>
    <td><img src="docs/images/apps.png" width="280" alt="应用页"></td>
    <td><img src="docs/images/settings.png" width="280" alt="设置页"></td>
  </tr>
</table>

## 功能

- **一张卡片。** 隐藏 Morphe 应用的卡片；本模块的卡片显示挂载数量，例如 `📦 3 of 4 Morphe apps root mounted (2 NoMount, 1 standard) · ⚠️ 1 not mounted`。
- **每个应用的挂载方式。** NoMount（内核重定向，挂载表中没有记录）、标准（bind mount）或其他提供者，另外显示 Morphe 的“仅 NoMount”设置和手机上的 NoMount 版本。
- **自动接管新应用。** 在 Morphe 中新修补或更新的应用约 10 秒内被收纳，无需重启。
- **WebUI。** 每个应用的状态和 Morphe 自己的“未挂载”原因，开机挂载开关，单独恢复某个应用的卡片，打开应用，查看挂载日志。
- **设置。** English、简体中文、Bahasa Indonesia（或跟随系统），跟随系统 / 浅色 / 深色 / AMOLED 主题。
- **更新器。** 正式版、预发布、Canary 三个通道，从 GitHub 检查，用 root 管理器热安装（KernelSU 上无需重启）。
- **不会丢失。** 停用或移除本模块后，所有 Morphe 卡片都会回来。

## 快速开始

1. 照常在 Morphe 中用 **Root mount** 安装方式修补应用。
2. 从 [Releases](https://github.com/Najip/Morphe-Container/releases) 下载 `Morphe-Container-<版本>.zip`，在 KernelSU、APatch 或 Magisk 中刷入。
3. 首次安装后重启一次。之后的更新会热安装。
4. 打开模块的 WebUI 查看和管理应用。Action 按钮以文字输出同样的状态。

遇到问题？在 WebUI 中打开 **设置 > 报告问题**。

## 文档

| 页面 | 内容 |
| --- | --- |
| [安装](docs/zh-CN/install.md) | 安装、更新通道、卸载、Morphe 卡片会怎样 |
| [WebUI](docs/zh-CN/webui.md) | 应用页和设置页、状态卡片、Action 按钮 |
| [工作原理](docs/zh-CN/technical.md) | 为什么 Morphe 照常工作、挂载方式检测、服务循环、文件 |
| [故障排除](docs/zh-CN/troubleshooting.md) | MC-xx 代码的含义和处理方法 |

## 兼容性

- Root：KernelSU（官方、Next、SukiSU 及其他分支）、APatch、Magisk。热安装需要带热安装 API 的 KernelSU；其他情况下更新会原地复制，或在重启后完成。
- WebUI：KernelSU 及分支、APatch、MMRL、WebUI X、KsuWebUI。
- 使用 `<包名>-morphe` 命名 root 挂载模块的 Morphe Manager（当前版本）。不处理 ReVanced Manager 的 root 安装。
- NoMount 是可选的；没有它时 Morphe 使用 bind mount，本模块显示为标准。

## 社区

- 新闻与发布：[Najip Akar Community](https://t.me/najipakar)（Telegram 频道）
- 提问与帮助：[Najip Akar Chats](https://t.me/najipakar_chat)（Telegram 群组）

## 致谢

- [Morphe](https://github.com/MorpheApp) 提供 Morphe Manager 和它的 root 挂载模块。Morphe Container 不属于 Morphe 项目，只是隐藏并读取它们的卡片。
- 共用的 WebUI 外观、更新器和下载器来自我的 [OhMyKeymint-webui-addon](https://github.com/Najip/OhMyKeymint-webui-addon) 和 [RKP-Mfr-Auto-Match](https://github.com/Najip/RKP-Mfr-Auto-Match)。

## 许可证

[GPL-3.0](LICENSE)
