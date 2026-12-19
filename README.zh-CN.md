# Herdr Files & Changes

**找文件、看 Diff，不用离开 Agent 终端。**

这是为 macOS 上的 [Herdr](https://herdr.dev) 做的独立社区布局。**Files** 把文件名和已保存正文放进同一个搜索框；**Changes** 默认先看工作树，需要时再打开历史。

[English](README.md) · [下载 v0.1.1](https://github.com/cunninglab/herdr-files-and-changes/releases/tag/v0.1.1) · [安装](docs/installation.md) · [权限](docs/permissions.md)

## 看演示

![六步演示：读笔记、搜索 retry、打开变更、看 Diff、标为已阅、按 Esc 返回](docs/images/workflow-preview.gif)

[下载 36 秒 MP4](https://raw.githubusercontent.com/cunninglab/herdr-files-and-changes/v0.1.0/docs/images/workflow.mp4) · [截图与操作步骤](docs/demo.md#中文)

演示为 v0.1.0。v0.1.1 的 Markdown 预览中，点 **Edit** 就能输入，原来的按钮叫 **Source**。点 **Preview** 可预览未保存的草稿。

画面录自 Herdr，使用示例支付项目和脚本输出，不是真实 Agent 对话。初次使用时右栏默认收起。

## 安装

已在 Apple Silicon、**Herdr App 0.1.21** 上测试。Git 视图需要支持 `--no-lazy-fetch` 的 Git，项目搜索需要 `rg`。不需要外部编辑器、GitHub 登录或模型订阅。详见[兼容性](docs/compatibility.md)。

1. 从 [v0.1.1](https://github.com/cunninglab/herdr-files-and-changes/releases/tag/v0.1.1) 下载 ZIP 和校验清单，在下载目录运行 `shasum -a 256 -c SHA256SUMS`。
2. 先保存草稿。按[安装指南](docs/installation.md)添加布局和九个独立命名的模组，不覆盖原文件。**保留原来的 `keys.json`。**
3. 逐个检查模组再切换。先在临时项目里[走一遍演示](docs/demo.md#中文)。如有问题，可按[卸载指南](docs/uninstall.md)切回原布局。

<details>
<summary>让 Agent 帮忙安装</summary>

```text
先读我的 Herdr 配置目录中的 AGENTS.md，再审核这个固定版本：
https://github.com/cunninglab/herdr-files-and-changes/tree/v0.1.1
先说明文件、外部程序和联网行为，保留现有布局、快捷键和草稿。
按 docs/installation.md 操作，不覆盖同名文件，逐个检查九个模组后再切换。
```

</details>

## 日常怎么用

- **找文件、改草稿。** 同时查路径和已保存正文，也能单独筛选。终端旁读 Markdown，用空格 Quick Look，按 `⌘S` 显式保存。
- **看完 Diff 回到原处。** 已暂存和未暂存分开看。Diff 占用同一个编辑区，聚焦 Diff 时按 `Esc` 返回草稿。提交历史按需打开。
- **保留自己的设置。** 快捷键可选，不抢 `⌘P`，不安装工具，默认不自动查询 GitHub。

SSH 文件只读。本地 Git 操作和批量替换可能改文件。**Viewed** 标记可能漏掉增删行数相同的二次修改，批准前重新打开 Diff。详见[权限](docs/permissions.md)和[快捷键](docs/shortcuts.md)。

## 项目资料

[参与贡献](CONTRIBUTING.md) · [架构](docs/architecture.md) · [Recipe](RECIPE.md) · [更新记录](CHANGELOG.md) · [安全](SECURITY.md)

基于 [Stefano Ginella 的 Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools/tree/304c7c7d6f9b4fb9772396ab18140cfa9ca62032) 和 [Herdr](https://github.com/herdrdev/herdr-app) 改编，非官方发行版。详见[固定上游版本](upstream/SOURCES.json)、[NOTICE](NOTICE)、[Apache-2.0](LICENSE) 和 [Material Icon Theme 的 MIT 图标许可](mods/clfc-files/icons/LICENSE)。
