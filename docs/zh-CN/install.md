# 安装

[English](../install.md) | [简体中文](install.md) | [Bahasa Indonesia](../id/install.md)

## 首次安装

1. 在 Morphe 中用 **Root mount** 安装方式修补应用。本模块安装之前或之后修补的应用都可以。
2. 从 [Releases](https://github.com/Najip/Morphe-Container/releases) 下载 `Morphe-Container-<版本>.zip`，在 KernelSU、APatch 或 Magisk 中刷入。
3. 安装程序立即隐藏 Morphe 卡片，并显示收纳了多少个。
4. 重启一次。服务循环和状态卡片在开机时启动。

Morphe 模块**不会被移动**，仍在 Morphe Manager 查找它们的 `/data/adb/modules/<包名>-morphe`。

## 更新

打开 WebUI，**设置 > 更新**：

| 通道 | 内容 |
| --- | --- |
| 正式版 | 只有正式版。默认。 |
| 预发布 | 最新的正式版或预发布（`vX.Y.Z-pre.N`）。 |
| Canary (CI) | `main` 每次推送的滚动构建，可能无法使用。 |

**检查更新** 向 GitHub 发出两个请求（无需登录）。打开 **打开 WebUI 时检查** 后，发现的更新也会显示在模块卡片上（`⬆️ Update: vX.Y.Z (Release)`）。

**更新到 vX.Y.Z** 只从本仓库的发布下载 zip，并与 GitHub 公布的 SHA-256 比对，确认是本模块后用 root 管理器自己的安装程序安装：

- 带热安装 API 的 KernelSU：立即生效，服务循环在新文件上重启。
- 其他管理器且模块已安装：文件复制到当前模块，立即生效。
- 其他情况：下次重启后完成（WebUI 提供重启按钮）。

KernelSU 管理器也会通过 `updateJson` 提示更新（仅正式版）。

## 卸载

在 root 管理器中移除模块并重启。`uninstall.sh` 让每个 Morphe 应用恢复自己的卡片，并删除 `/data/adb/morphe-container`。停用模块也会在 10 秒内恢复卡片，并保留设置。

## 自行构建

```sh
git clone https://github.com/Najip/Morphe-Container
cd Morphe-Container
./build.sh        # 运行测试，然后构建 Morphe-Container-<版本>.zip
```

`bin/dl.jar`（下载器）需要 JDK 和 Android build-tools（`d8`）。没有它们时 zip 不含下载器，更新改用 curl 或 root 管理器的 busybox 下载。
