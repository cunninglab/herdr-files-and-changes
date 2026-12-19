# Check editing and terminal return on macOS

Use a source checkout, a spare Herdr profile, and a separate Core. Confirm the spare Core has no user terminals before starting. Never automate keys in a working session. Run these commands as a contributor, not as part of installation.

1. Run `python3 scripts/interaction_probe.py create`. It prints a new temporary folder with `single`, `parent` and `large`. The parent holds 20 Git checkouts. The large folder has 422 entries excluding `.git`.
2. Open each folder as a workspace. In the test terminal run `python3 /absolute/path/to/scripts/interaction_probe.py plain`. Repeat with `tui` for an alternate screen that repaints on resize. Press Left to confirm `ACK left` before testing.
3. Open **Files**. Try `note.md` and `code.js` directly, under `parent/p00`, and under `parent/p00/nested/lib/views`. Test a single click followed immediately by **Edit**. Type a marker without clicking the body. Check that Preview shows the marker and disk does not. Save and read the file back. For clean timing runs use a fresh fixture without edits.
4. Close the last file with `⌘W` and send Left. Check the terminal identity, restored width, and `ACK left`. Repeat with the file tab close button. Scroll to the last row of the large folder, open it and check its name. Return to the top. Check selection, folder expansion, and drag targets in the disposable tree.
5. Press `q` in the probe to restore terminal mode and print the log path. `size` records width and height changes. `left` records receipt of the Left sequence. Both use Unix nanoseconds. No other keys are logged.

For timing, pair the log with timestamps at the point of sending Close and Left on the same Mac. Check for clock jumps. Do not treat `size` as input readiness. Reject missing, duplicated or out-of-order events. Compare the first trial separately and alternate revisions for at least five more trials. Include the time between sending Close and sending Left. Manual key spacing is not a performance measurement.

## Local comparison for issue #3

Herdr App 0.1.21 and Core 0.1.23 ran on Apple Silicon with a 1280 × 820 window and Files visible. The comparison alternated the old and new code for six rounds in the same isolated app. The first round is separate. Each row below combines five subsequent Markdown and five JavaScript opens per version. Times are medians in milliseconds with the observed range. Every trial required the expected document, a pane close, the original terminal in focus, a width change back, and a matching Left receipt. All 192 trials passed those checks.

A test-only shortcut called the normal Files open action with the fixture path. Timing starts at `⌘W` dispatch, not at the open action. The driver sent Left about 26 ms later. The endpoint is the test process reading Left, not the next frame appearing. A separate sample showed script rendering and native layout during the large-tree run. The comparison includes lightweight event markers on both revisions. It does not measure a production agent or a cold app launch.

| Workspace | Terminal | Before | After |
| --- | --- | ---: | ---: |
| Single | Plain | 32.5 (29.2 to 35.0) | 32.7 (30.8 to 35.0) |
| Single | TUI | 32.1 (29.5 to 34.4) | 32.1 (28.3 to 34.5) |
| Parent | Plain | 34.2 (30.0 to 37.4) | 32.9 (27.5 to 36.3) |
| Parent | TUI | 31.7 (30.0 to 36.7) | 32.6 (31.2 to 40.6) |
| Deep file | Plain | 32.4 (29.9 to 36.9) | 31.8 (28.9 to 34.6) |
| Deep file | TUI | 32.8 (30.8 to 35.8) | 32.5 (28.1 to 36.3) |
| 422 entries | Plain | 52.9 (40.9 to 61.1) | 32.6 (30.1 to 40.0) |
| 422 entries | TUI | 50.2 (31.2 to 59.9) | 36.3 (31.1 to 43.6) |

The first round across 16 combinations had medians of 33.1 and 32.4 ms. The clearest difference was in the long tree with plain input. The TUI ranges overlap. Repository nesting alone did not reproduce a sustained pause. These numbers do not establish a general speedup.
