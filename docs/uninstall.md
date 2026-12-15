# Switch back, remove or upgrade

Save drafts, finish pending operations and close this layout's editor and Diff panes. Switch to the previous layout first. Remove only shortcuts you added whose values are unchanged. Keep subsequent customizations. Remove `layouts/files-and-changes.json` and only the nine folders listed in [the source map](../upstream/SOURCES.json) that you installed. Keep Herdr's `data/`, `shared.json`, settings and original mods intact. Local drafts, cached previews, search history and layout state can remain. Back them up before considering removal.

For an upgrade, move the old layout and mods together to a backup outside Herdr home. Follow [installation](installation.md) for the replacement. If a check fails, remove the new set and restore the old set and key changes. Never mix two versions of Editor and Diff. There is no background updater.
