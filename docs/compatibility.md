# Compatibility

Tested on Apple Silicon with Herdr App 0.1.21, Core 0.1.23, Git 2.54 and ripgrep. The Git views require `git --no-lazy-fetch --version` to work. The GUI environment needs to find these programs. No support claim for Intel, Windows, Linux, other Herdr versions or every optional converter. SSH write refusal is covered by local fixtures, not certification of a live remote host.

The nine mods load independently of Power Tools. Coexistence was exercised with the seven overlapping upstream mods from the pinned commit installed side by side. That does not guarantee compatibility with all extensions. Draft protection applies to tracked paths in this layout, not unsaved buffers in other editors. Replacements are per-file, not a project-wide transaction.

The [file interaction checks](interaction-check.md) use a synthetic terminal. They do not cover the resize cost of every terminal application.
