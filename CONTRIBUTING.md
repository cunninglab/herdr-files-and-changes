# Contribute

Start with [the recipe](RECIPE.md) and [architecture](docs/architecture.md). Use synthetic repositories, never real unsaved files. Report the Herdr App version, OS and a minimal reproduction. Keep command names and shared keys isolated from other layouts. Include a test for changed behavior.

Use Node 22+, Python 3.10+, Git and ripgrep on macOS. Run `python3 scripts/build.py --check`, `node --experimental-vm-modules --test tests/*.mjs` and `python3 scripts/release.py`. Test in a spare profile and Core per [installation](docs/installation.md). Check all nine mods with `herdr-app check`, then try both loading and removing the layout. CI checks packaging and simulated host behavior, not the live GUI.

Maintain the release files directly. For an upstream update, compare the files listed in `upstream/SOURCES.json` with the pinned originals. Preserve local adaptations and attribution. Do not edit `clfc-editor/review/` directly. Tag a tested commit. Download that tag's build artifact and verify the checksum before publishing it.

For changes to Files or Editor, run the [interactive checks](docs/interaction-check.md) in addition to CI.
