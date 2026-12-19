# Herdr Files & Changes

**Find the file. Read the diff. Keep your agent in view.**

An independent macOS layout for [Herdr](https://herdr.dev). **Files** brings file names and saved text into one search. **Changes** opens on your working tree, with history one click away.

[简体中文](README.zh-CN.md) · [Get v0.1.0](https://github.com/cunninglab/herdr-files-and-changes/releases/tag/v0.1.0) · [Install](docs/installation.md) · [Permissions](docs/permissions.md)

## See it in action

![Six-step Herdr walkthrough: read a note, find retry, open Changes, inspect a diff, mark it Viewed, and press Esc to return](docs/images/workflow-preview.gif)

[Download the 36-second MP4](https://raw.githubusercontent.com/cunninglab/herdr-files-and-changes/v0.1.0/docs/images/workflow.mp4) · [Screenshots and walkthrough](docs/demo.md)

The clip shows v0.1.0. In the development version, click **Edit** instead of **Source** to type in a Markdown file. Click **Preview** to read the draft.

Recorded in Herdr using a sample payment repository and scripted terminal output. The layout starts with the right panel closed.

## Install

Tested on Apple Silicon with **Herdr App 0.1.21**. Git views require Git with `--no-lazy-fetch`, and project search requires `rg`. No external editor, GitHub login, or model subscription is needed. See [compatibility](docs/compatibility.md).

1. Download the ZIP and checksum from [v0.1.0](https://github.com/cunninglab/herdr-files-and-changes/releases/tag/v0.1.0). From the download directory, run `shasum -a 256 -c SHA256SUMS`.
2. Save open drafts. Follow the [installation guide](docs/installation.md) to add the layout and its nine namespaced mods without overwriting existing files. **Keep your `keys.json`.**
3. Check each mod before switching. Try [the walkthrough](docs/demo.md) on a disposable project. [Uninstall and rollback](docs/uninstall.md) are documented.

<details>
<summary>Install with an agent</summary>

```text
Read my Herdr home's AGENTS.md and review this pinned layout:
https://github.com/cunninglab/herdr-files-and-changes/tree/v0.1.0
Explain file, program and network access first. Keep my layout, shortcuts
and drafts. Follow docs/installation.md, do not overwrite files, and
check all nine mods before switching.
```

</details>

## How it fits your workflow

- **Find and edit.** Search paths and saved text together, or narrow to one type. Read Markdown beside the terminal, preview a file with Quick Look, or save a draft explicitly with `⌘S`.
- **Review and return.** See staged and unstaged changes separately. Open a diff in the same editor pane, then press `Esc` with Diff focused to return to the draft. Use history when you need it.
- **Keep your setup.** Shortcuts are optional. This layout does not take over `⌘P`, install tools, or turn on automatic GitHub queries.

SSH files are read-only. Local Git actions and bulk replace can modify files. A **Viewed** mark can survive a same-size edit; reread the patch before approving. See [permissions](docs/permissions.md) and [shortcuts](docs/shortcuts.md).

## Project links

[Contributing](CONTRIBUTING.md) · [Architecture](docs/architecture.md) · [Recipe](RECIPE.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md)

Adapted from [Stefano Ginella's Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools/tree/304c7c7d6f9b4fb9772396ab18140cfa9ca62032) and [Herdr](https://github.com/herdrdev/herdr-app). This is not an official release of either project. See [source pins](upstream/SOURCES.json), [NOTICE](NOTICE), [Apache-2.0](LICENSE), and the [MIT license for Material Icon Theme icons](mods/clfc-files/icons/LICENSE).
