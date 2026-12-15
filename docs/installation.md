# Add the layout without replacing your profile

1. Read your Herdr home’s `AGENTS.md`, the [recipe](../RECIPE.md), [permissions](permissions.md) and files to be installed. Use a tagged release. Agents: explain effects first. Never run a repository script as part of a user install.
2. Save drafts and finish running searches, replacements and Git actions. Record the current layout and back up `keys.json` outside the profile. Herdr home is normally `~/.config/herdr-app`. Do not change settings or trust.
3. Check all destinations before copying. Stop if `layouts/files-and-changes.json` or any of the nine `mods/clfc-*` names is taken. Do not rename just one folder. Copy that JSON and those nine whole folders to their corresponding locations. Keep the embedded `clfc-editor/review/` directory. Do not copy the repository over the profile.
4. Optionally merge [keys.json](../keys.json) by section and key. Skip any conflicting or shadowed shortcuts, including global shortcuts that a layout key would mask, unless the user approves. Preserve all other keys. Editing the keymap can make future default updates manual. Do not add any global section. Use the palette for Go to File.
5. Run `herdr-app check /absolute/path/to/mod` for each of the nine installed mods. Stop on failure. After saving existing work, use the layout picker or `herdr-app do layout.switch '{"name":"files-and-changes"}'`. Confirm `herdr-app status` shows that layout without new errors. The right panel starts hidden.
6. Open a disposable Git project. Exercise Files, Text, Changes and Esc back to the draft. Switch to the previous layout and check its bindings. If anything is wrong, [roll back](uninstall.md).

Existing Power Tools directories can remain installed. Close their editor panes before switching: drafts and review state are independent and do not sync between editors. The two layouts may offer similarly titled commands. This product uses `clfc-*` names. Do not edit the same file through both at once.
