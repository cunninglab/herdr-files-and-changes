# One pane for two views

`clfc-tabs` controls the Files, Search and Changes children in one stack. Search is a state of Files. `clfc-sidebar` adapts the native command and space controls. Files, Search, Quick Open and terminal links send a tab-scoped `clfc-editor.open` request. Changes sends a review request through the same channel. The editor retains ownership of documents, drafts and focus. Embedded review renders the saved Git state, not the hidden buffer. `clfc-diff` also supplies popup views.

Herdr restricts relative imports to one mod. Edit `mods/clfc-diff/*.js`, run `python3 scripts/build.py` and commit the matching copy in `mods/clfc-editor/review/`. The installed layout needs no build. [Source pins](../upstream/SOURCES.json) identify the original components. Review upstream changes against the named modules before updating a pin, especially cross-mod commands, draft checks and Git writes. The [recipe](../RECIPE.md) describes the view tree.

## Focus and tree redraws

A single click asks Editor to keep focus in Files. Herdr can move focus as it attaches the pane, so Files retries. A press outside Files invalidates those retries. **Edit** uses the same preview command as `⇧⌘V` and focuses the existing text state.

Files keeps one 28 px child per expanded path. The native scroll handle addresses children by index. Distant rows keep their height and Finder drop target without building icons or labels. Expanded ancestors still supply nested Git status. A long jump or internal drag can require full rows. Native virtual lists cannot register the per-row mouse and drop callbacks used here.
