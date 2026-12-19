# Suggested keys on macOS

The supplied [keymap](../keys.json) is a fragment. Existing terminal, mod and input contexts can override layout keys. All features below also have visible controls or palette entries except where noted.

| Focus | Key | Action |
| --- | --- | --- |
| Layout | ⇧⌘E / ⇧⌘G | Toggle Files / Changes |
| Layout | ⇧⌘F | Search saved project text |
| Layout | F4 / ⇧F4 | Next / previous match |
| File tree | Space | Quick Look |
| Editor | ⌘S / ⌘W | Save / close |
| Editor | ⌘F / ⌥⌘F | Find / replace |
| Editor | ⇧⌘G | Previous find match, not Changes |
| Editor | ⇧⌘V | Switch between Edit and Preview |
| Embedded Diff | Esc / ⌘W | Return to the editor, or close if empty |

Keep Command-P as configured. To opt into quick-open, bind an unused key in `layout:files-and-changes` to `mod.open:clfc-quick-open`. A native find field or input method may consume Escape first.
