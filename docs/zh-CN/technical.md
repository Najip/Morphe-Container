# 工作原理

[English](../technical.md) | [简体中文](technical.md) | [Bahasa Indonesia](../id/technical.md)

## 为什么隐藏是安全的

Morphe Manager 的 root 安装器（[morphe-manager](https://github.com/MorpheApp/morphe-manager) 中的 `RootInstaller.kt`）为每个应用在 `/data/adb/modules/<包名>-morphe` 保留一个模块：

| 文件 | 使用者 |
| --- | --- |
| `<包名>.apk`、`<包名>-stock.apk`、原版 split | 开机脚本挂载它们；Morphe 检查它们判断应用是否为 root 安装（`hasModuleCopies`） |
| `post-fs-data.sh`、`service.sh`、`action.sh` | root 管理器开机时运行；`service.sh` 挂载修补后的 APK 并监视 framework 重启 |
| `stock-paths.txt`、`nomount-only`、`tw_config` | 由上述脚本（以及 Treat Wheel）读取 |
| `module.prop` | **只写入**：Morphe 用 `sed` 把状态写入 `description=`，并忽略错误 |
| `log.txt`、`post-fs-data.log` | 脚本写入的开机日志 |

root 管理器一侧（KernelSU `ksud`，`module.rs`）：

- `foreach_module` 对 `/data/adb/modules` 中**每个**没有 `disable` 或 `remove` 文件的文件夹运行 `post-fs-data.sh` / `service.sh`，不看 `module.prop`。
- `list_module`（模块列表的数据来源）**跳过没有 `module.prop` 的文件夹**。

所以把 `module.prop` 改名为 `module.prop.hidden` 只会去掉卡片，其他一切不变：开机挂载、framework 重启监视、Morphe 的挂载 / 卸载挂载 / 更新 / 恢复，以及卸载时的 `rm -rf`。卡片隐藏期间唯一缺少的是 Morphe 的状态行，本模块自己计算它（见下文）。

Morphe 安装或更新应用时会写入新的 `module.prop`。本模块再次隐藏它；如果旧的 `module.prop.hidden` 和新的 `module.prop` 同时存在，旧的会被删除，始终以 Morphe 最新的为准。

## 挂载方式

对每个应用，本模块找出原版 APK 路径（`cmd package path`，优先 `/data/app/`），并按 Morphe 自己的顺序检查：

1. **NoMount：** 存在 NoMount CLI（`/data/adb/modules/nomount/bin/nm`、`/data/adb/ksu/bin/nm`、`/data/adb/ap/bin/nm`），且 `nm rule list` 中有该路径的规则。内核为除 `system_server` 外的所有 UID 把路径重定向到修补后的 APK，挂载表中没有记录。NoMount 可用时 Morphe 会撤掉 bind mount，所以先检查它。
2. **标准：** 原版路径是 init 挂载命名空间（`/proc/1/mountinfo`）中的挂载点，即修补后 APK 的 bind mount。
3. **其他提供者：** 两者都不是，但原版路径的大小等于修补后的 APK（Morphe `isAppMounted` 的最后一项检查），例如其他 VFS 重定向。
4. 否则为**未挂载**。原因取自该应用 `log.txt` 中最后一行 `Not mounting:`，由 Morphe 的 `service.sh` 写入。

`nomount-only` 为 `1` 表示 Morphe 设置为仅 NoMount：不回退到 bind mount，没有 NoMount 时应用保持未挂载。

## 生命周期

| 时机 | 脚本 | 作用 |
| --- | --- | --- |
| 安装 | `customize.sh` | 立即隐藏卡片；尽可能热安装 |
| post-fs-data | `post-fs-data.sh` | 在管理器列出之前隐藏卡片（只改名，不阻塞开机） |
| late start | `service.sh` | 等待 `sys.boot_completed`，然后每 10 秒循环：隐藏新卡片，有变化时（应用列表、Morphe 开机日志、`disable` 文件、设置、更新提示）以及每 5 分钟重新统计 |
| 热安装 | `mc_hot.sh` | 停止旧循环，在新文件上启动，刷新卡片 |
| 停用 / 移除 | `service.sh` | 10 秒内发现 `disable` / `remove`，恢复所有卡片并退出 |
| 卸载 | `uninstall.sh` | 恢复所有卡片，删除 `/data/adb/morphe-container` |

循环每 10 秒只做一次 `ls`/`stat`。较慢的 `cmd package path` 只在有变化时运行。

## 文件

`/data/adb/morphe-container`（权限 700）：

| 文件 | 含义 |
| --- | --- |
| `shown.list` | 保持显示自己卡片的模块 id |
| `show_all` | 总开关关闭时存在 |
| `webui_prefs` | 语言、主题、更新通道、自动检查 |
| `self_update.note` | 状态卡片上的更新行 |
| `update.progress`、`update.log`、`install_state` | 最近一次更新：实时进度、安装器输出、热安装或重启 |

## 命令

WebUI 调用 `sh /data/adb/modules/morphe-container/mc.sh <命令>`，在 root shell 中也可以使用：

| 命令 | 作用 |
| --- | --- |
| `list` | 每个应用一行，以 Tab 分隔：id、包名、名称、版本、启用、卡片、状态、原因、模式 |
| `status` | 重新统计并写入状态卡片 |
| `engine` | NoMount CLI 和版本 |
| `show-all 1\|0` | 关闭 / 打开总开关 |
| `card <id> shown\|hidden` | 单个应用的卡片 |
| `enable <id> 1\|0` | 开机挂载 |
| `open <id>`、`log <id>` | 打开应用、输出它的 Morphe 日志 |

在修改任何东西之前都会检查 id（`<包名>-morphe`，只允许字母、数字、`.` `_` `-`，且文件夹必须存在）。

## 更新器

`selfupdate.sh` 是 OhMyKeymint-webui-addon 的更新器，精简到本模块。它只接受 `https://github.com/Najip/Morphe-Container/releases/download/…` 的 zip，依次用 `bin/dl.jar`（通过 `app_process` 运行的小型 Java 下载器，使用 Android 自己的 TLS）、curl、root 管理器的 busybox `wget` 下载。它与 GitHub 的 `digest` 比对 SHA-256，检查 `id=morphe-container`，再用 `ksud module install`、`apd module install` 或 `magisk --install-module` 安装。

版本和 CI 与另外两个模块相同：`base_version.sh`（比最新正式版高一个补丁号）、基于时间的 `versionCode`、`main` 每次推送都更新的滚动 `canary` 发布，以及正式发布时写入的 `update.json`。
