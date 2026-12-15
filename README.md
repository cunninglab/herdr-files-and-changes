# Herdr Files & Changes

Find files, edit a draft and review Git changes beside your agent. This independent [Herdr](https://herdr.dev) layout keeps two controls in the tab bar: **Files** and **Changes**.

[简体中文](README.zh-CN.md) · [Install](docs/installation.md) · [Permissions](docs/permissions.md) · [Shortcuts](docs/shortcuts.md) · [Recipe](RECIPE.md)

![A synthetic payment project: terminal on the left, retry diff in the center and three changed files in the right panel](preview.png)

The screenshots show a local demo repository with scripted terminal output, not a live agent run. The layout starts with the right panel closed.

## Install

Tested on Apple Silicon with Herdr App 0.1.21. Use Git with `--no-lazy-fetch` support for Git views and ripgrep (`rg`) for search. No external editor, GitHub login or model subscription is required. Check [compatibility](docs/compatibility.md) before installing.

Ask your Herdr agent:

```text
Read ~/.config/herdr-app/AGENTS.md and review this pinned layout:
https://github.com/cunninglab/herdr-files-and-changes/tree/v0.1.0
Explain file, program and network access before installing. Keep my layout
and existing shortcuts. Do not overwrite files or switch with unsaved work.
Follow docs/installation.md and check each mod before switching.
```

The release is ready to copy. **Do not replace your keys.json.** The supplied file contains suggestions for this layout and its mods only. Command-P stays yours. Read [how to remove it](docs/uninstall.md).

## Try a review

1. In **Files**, enter `retry`. **All** groups filenames and saved-text matches. **Text** adds search options and local replacement. A draft is not a saved match.
2. Click a result, edit the file and leave it unsaved. **Changes** lists saved Git changes. A partially staged file counts once in the badge but can have two review entries.
3. Select a change. Diff occupies the editor pane in this tab. With Diff focused, press **Esc** to return to the draft or **File** to open the working copy. Saving checks for changes on disk.

| Search across paths and text | Read Markdown beside the terminal |
| --- | --- |
| ![Search results](docs/images/search.png) | ![Files with Markdown](docs/images/files.png) |

[Working tree](docs/images/changes.png) · [Viewed example](docs/images/review.png) · [Demo walkthrough](docs/images/workflow.mp4)

**Limits:** SSH editing is off. Git actions and bulk replacement can change local files. Viewed marks use change counts, not content hashes. Review the diff again after another edit. The layout does not install software or enable automatic GitHub queries.

## Credits

Adapted from [Stefano Ginella's Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools/tree/304c7c7d6f9b4fb9772396ab18140cfa9ca62032) and [Herdr](https://github.com/herdrdev/herdr-app). The changes focus on navigation, search, draft handling and a shared editor and review pane. This is not an official release of either project. See [source pins](upstream/SOURCES.json), [NOTICE](NOTICE) and [Apache-2.0](LICENSE). [Material Icon Theme](mods/clfc-files/icons/LICENSE) icons are MIT licensed.
