# AI-Anode

AI anode 是用于房屋检查记录、照片标注和报告整理的 Windows 软件。本仓库保存 v0.1.11 源代码、自动测试、构建脚本和已发布的软件包。

## 下载与启动

1. 打开 [v0.1.11 下载页](https://github.com/inspekhome/AI-Anode/releases/tag/v0.1.11)。
2. 下载 `AI-anode-Windows-v0.1.11.zip`，把整个压缩包解压到一个新文件夹。
3. 从该文件夹运行 `AI anode.exe`。启动器需要同目录中的 `app` 和 `runtime` 文件夹。

软件包包含 Node.js 运行环境和使用说明。AI 功能需要在软件设置中配置自己的 API 服务和密钥。调用费用由相应服务商收取。

## v0.1.11 更新内容

- 在报告的 System Checks 中，点击章节右上角的 **× Remove section**，确认后可移除整章、组件及该章说明。至少保留一章。模板及其他报告保持原样。
- 关联的笔记、照片和标注保留在 **Other observations**。离开当前报告前，可以在侧栏点击 **Undo section removal** 依次撤销。
- 选择 **NI** 时，**Limitation** 可以留空。每次打开报告，每章最多提示一次。最终检查仍会定位漏选状态的项目，并提醒复核空章节。
- 导出 PDF 时，短笔记与其标签尽量保持在同一页。

## 照片标注

AI Annotate 根据当前 Note 的文字和照片内容匹配问题，支持同一问题的不同角度，也支持照片和文字顺序不同的情况。请逐张复核 AI 箭头，在 **Edit photo** 中手动调整后保存 Note。

## 数据与版本

本次发布于 2026-12-16。软件包和源码包均不包含客户报告、数据库、API 密钥或浏览器资料。请使用软件中的 **Back up data** 单独备份报告。

发布页提供 Windows 软件包和 `AI-anode-Source-v0.1.11.zip` 源码包。每个 ZIP 均附有对应的 SHA-256 校验文件。许可证和第三方声明随包提供。

## 继续开发

源代码位于 `app/`，自动测试位于 `tests/`，打包脚本位于 `scripts/`。源码包不含运行环境和本地依赖目录。

请先阅读 [开发、测试与打包说明](docs/DEVELOPMENT.md)，再查看 [完整应用说明](docs/APPLICATION.md) 与 [贡献约束](AGENTS.md)。
