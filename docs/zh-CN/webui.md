# WebUI

[English](../webui.md) | [简体中文](webui.md) | [Bahasa Indonesia](../id/webui.md)

从模块卡片（WebUI 按钮）打开，支持 KernelSU、APatch、MMRL、WebUI X 和 KsuWebUI。

## 应用页

![应用页](../images/apps.png)

- **概览：** Morphe 应用总数、已挂载（分为 NoMount 和标准）、未挂载、开机不挂载。
- **挂载引擎：** 手机上是否有 NoMount 及其版本（`22 (605)`）。有 NoMount 时 Morphe 在内核中重定向 APK，挂载表中没有记录；没有时 Morphe 用 bind mount（标准）。
- **收纳 Morphe 卡片：** 总开关。关闭后所有 Morphe 卡片回到模块列表。
- **每个应用一张卡片：**
  - 状态：*已挂载*、*未挂载*（附 Morphe 自己的原因，例如商店更新替换了版本）、*应用未安装*、*开机不挂载*
  - **挂载方式：** *NoMount*、*标准* 或 *其他提供者*（见 [工作原理](technical.md#挂载方式)）
  - *仅 NoMount*：在 Morphe 中设置；该应用不会回退到 bind mount
  - **开机挂载：** 等同于应用自己卡片上的开关（创建或删除 `disable` 文件，下次开机生效）
  - **显示它自己的卡片：** 只把这个应用的卡片放回模块列表
  - **打开应用** 和 **日志**（该应用的 Morphe 开机日志：`log.txt` 和 `post-fs-data.log`）

重新挂载、更新或移除应用请照常使用 Morphe Manager，本模块会自动跟上。

## 设置页

![设置页](../images/settings.png)

- **语言：** 跟随系统、English、简体中文、Bahasa Indonesia。
- **主题：** 跟随系统、浅色、深色、AMOLED（纯黑）。
- **更新：** 通道、已安装和最新版本、检查和安装。见 [安装](install.md#更新)。
- **帮助：** 本文档、**报告问题**（打开已填好设备、root 管理器、模块版本和挂载引擎的 GitHub issue）、仓库和 Morphe 网站。

设置保存在 WebUI 和 `/data/adb/morphe-container/webui_prefs` 中，清除 WebView 数据后也不会丢失。

## 状态卡片和 Action 按钮

本模块卡片的说明文字就是状态，由服务循环刷新：

```
📦 3 of 4 Morphe apps root mounted (2 NoMount, 1 standard) · ⚠️ 1 not mounted
```

还可能出现：`⏸️ N disabled`、`cards shown`（总开关关闭）、`⬆️ Update: vX.Y.Z (Release)`。
开机后 Morphe 自己的脚本等待应用（最多 3 分钟）期间显示 `⏳ Checking Morphe mounts...`。

**Action** 按钮输出同一行、挂载引擎，以及每个应用一行。
