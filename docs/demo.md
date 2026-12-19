# Files to Diff, without leaving the tab

[English README](../README.md) · [中文 README](../README.zh-CN.md) · [Download the MP4 (36 seconds)](https://raw.githubusercontent.com/cunninglab/herdr-files-and-changes/v0.1.0/docs/images/workflow.mp4)

The v0.1.0 captures show **Source**. In the development version, use **Edit** to type, **Preview** to read the draft, and `⌘S` to save.

![Development version with Edit first under the file tab](images/edit-panel.png)

These are captures from Herdr with a synthetic project. The terminal text is scripted.

### 1. Find a file or a line

Open **Files** and search for `retry`. **All** groups filename and saved-text matches; use **Text** for a narrower search. Unsaved draft content is not part of the results.

![Files shows retry matches in filenames and saved text](images/search.png)

### 2. Open the working-tree diff

Open **Changes** and pick a file. Staged and unstaged entries can be reviewed separately. Use history only when you want to compare commits.

![Changes lists the working tree beside the terminal and diff](images/changes.png)

### 3. Return to the draft

Focus the diff and press **Esc** to return to the open note. **Viewed** helps track progress; reopen the patch if the file changes again, even when the line counts stay the same.

![Herdr workspace with the terminal beside the editor](images/files.png)

## 中文

演示为 v0.1.0。开发版把 **Source** 改为 **Edit**，点击后直接输入。点 **Preview** 可阅读草稿，按 `⌘S` 保存。

1. **Files** 搜 `retry`，可同时看到文件名和已保存正文的匹配。未保存的草稿不参与项目搜索。
2. **Changes** 默认显示工作树。点文件查看 Diff，已暂存和未暂存分开；需要时再打开历史。
3. Diff 聚焦时按 **Esc** 返回草稿。文件再次修改后要重看补丁，不能只看 **Viewed** 标记。

[下载带字幕的 36 秒 MP4](https://raw.githubusercontent.com/cunninglab/herdr-files-and-changes/v0.1.0/docs/images/workflow.mp4) · [静态完整界面](../preview.png)
