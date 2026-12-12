# 故障排除

[English](../troubleshooting.md) | [简体中文](troubleshooting.md) | [Bahasa Indonesia](../id/troubleshooting.md)

| 代码 | 现象 | 原因 | 处理 |
| --- | --- | --- | --- |
| MC-01 | 某个 Morphe 卡片又出现在模块列表中 | Morphe 刚安装或更新了该应用，写入了新的 `module.prop` | 等 10 秒后刷新列表。如果仍在：服务循环没有运行（首次安装后未重启，或本模块已停用）。重启一次。 |
| MC-02 | **未挂载**，附原因 | Morphe 自己的开机脚本无法挂载；原因来自 Morphe | 通常是商店更新替换了版本：打开 Morphe 恢复或重新修补。详情看 **日志**。 |
| MC-03 | **应用未安装** | 当前用户下没有该包名的应用 | 通过 Morphe 重新安装，或在 Morphe 中移除该应用。 |
| MC-04 | 卡片显示 `⏳ Checking Morphe mounts...` 好几分钟 | Morphe 的脚本对每个应用最多等待包管理器 3 分钟 | 等待。如果一直不变，打开 WebUI（会重新统计）并报告。 |
| MC-05 | 挂载方式为 **其他提供者** | 应用读取的是修补后的 APK，但既不是 NoMount 也不是 bind mount | 通常没问题（其他 VFS 模块在重定向）。确认该应用只有一个 root 安装。 |
| MC-06 | **未挂载**，模式为 *仅 NoMount* | Morphe 设置为仅 NoMount，但 NoMount 不存在或太旧（Morphe 需要协议 22+） | 安装或更新 NoMount，或在 Morphe 中关闭仅 NoMount 后重新挂载。 |
| MC-07 | **检查失败 (http 403)** | GitHub 对未登录请求的限制（每个 IP 每小时 60 次） | 稍后再试，或换个网络。 |
| MC-08 | **更新失败：checksum mismatch** | 下载的文件不是 GitHub 发布的文件 | 再试一次；错误的文件已删除。反复出现请报告。 |
| MC-09 | **更新失败：nodownloader / nodownload** | 没有可用的下载器，或没有网络 | 检查网络。也可以从 Releases 手动刷入 zip。 |
| MC-10 | 所有 Morphe 卡片都回来了 | 本模块被停用或移除，或总开关已关闭 | 正常。打开总开关，或重新启用本模块。 |

仍然无法解决？**设置 > 报告问题** 会打开已填好设备、root 管理器、模块版本和挂载引擎的 GitHub issue。修补本身的问题请到 [Morphe](https://github.com/MorpheApp/morphe-manager/issues)。
