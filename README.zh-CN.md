# Herdr Files & Changes

在 Agent 终端旁边找文件、改草稿、看 Git 差异。顶栏只有两个入口：**Files 找文件，Changes 看变化**。这是独立社区布局，不是 Herdr 官方发行版。

[English](README.md) · [安装](docs/installation.md) · [权限](docs/permissions.md) · [快捷键](docs/shortcuts.md) · [卸载](docs/uninstall.md)

![终端、差异和变更列表并排显示](preview.png)

截图来自真实 Herdr 界面，使用合成支付项目和脚本输出，不是真实 Agent 对话。初次使用时右栏默认收起。

## 安装

已在 Apple Silicon、Herdr App 0.1.21 上测试。Git 视图需要支持 `--no-lazy-fetch` 的 Git，项目搜索需要 `rg`。不依赖微软 Edit、Office、GitHub 登录或模型订阅。复制下面这段话给你的 Agent：

```text
先读 ~/.config/herdr-app/AGENTS.md，再检查以下布局的 RECIPE.md 和所有待安装文件：
https://github.com/cunninglab/herdr-files-and-changes/tree/v0.1.0
先说明文件、外部程序和联网行为，保留现有布局、快捷键和草稿。
按 docs/installation.md 安装，不覆盖同名文件。逐个检查 9 个模组后再切换。
```

手动安装时把 `layouts/files-and-changes.json` 和 `mods/` 下九个 `clfc-*` 文件夹分别复制进 Herdr 配置目录的对应位置。遇到同名文件请停止。逐个运行 `herdr-app check <模组目录>`。**不要替换原来的 keys.json**。按需合并缺失的键位，已有绑定优先。`⌘P` 保持原样，可在命令面板选择 Go to File。保存已有工作，再用布局选择器切换到 `files-and-changes`。

## 使用

- **Files**：输入 `retry` 同时匹配文件名和已保存正文。Files 只查路径，Text 支持正则、范围和本地替换。替换会跳过本布局识别的草稿，不保证其他编辑器未保存的内容安全。
- **阅读与编辑**：Markdown 可阅读、编辑、分栏。文件树中按空格调用 Quick Look。专业格式可以交给本机应用。`⌘S` 显式保存，发现外部修改时先处理冲突。
- **Changes**：默认先看工作树，按文件路径去重计数，已暂存与未暂存分开审查。点击变更在同一编辑器区域看 Diff，聚焦 Diff 时 `Esc` 返回，File 打开工作副本。Viewed 依据增删行数，不等于内容审签。
- **快捷键**：合并建议键位后，`⇧⌘E` 打开文件树，`⇧⌘F` 查正文，`⇧⌘G` 在终端打开变更、在编辑器查找上一处。输入法可能先消费一次 Esc。

![文件名和正文组合搜索](docs/images/search.png)

## 权限和卸载

项目文件读写、Git 操作、外部打开和生成提交信息均可能产生实际影响。GitHub 自动标记默认关闭。显式远程 Git 操作、SSH、浏览器和可选 AI 工具可能联网。SSH 编辑关闭，远程预览可能生成本地临时副本。不要在不信任的项目上使用写入或执行工具。详见[权限和程序列表](docs/permissions.md)。

卸载前保存草稿，关闭本布局的编辑窗格，切回原布局。只移除本次新增的键位、布局和九个模组。不要删除整个数据目录。更新前先备份，勿把不同版本的组件混用。

基于 [Stefano Ginella 的 Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools/tree/304c7c7d6f9b4fb9772396ab18140cfa9ca62032) 和 [Herdr](https://github.com/herdrdev/herdr-app) 改编。详见 [Apache-2.0](LICENSE)、[NOTICE](NOTICE) 和 [MIT 图标许可](mods/clfc-files/icons/LICENSE)。
