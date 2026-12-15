// Modified for Herdr Files & Changes (cunninglab, 2026). See NOTICE.
import { exec, shared } from "herdr";

// macOS can resolve different spellings, symlinks and hard links to one file.
export async function hasDraft(path) {
  const paths = () => Object.values(shared("clfc-editor.drafts") ?? {}).flat();
  const before = paths();
  if (!before.length) return false;
  if (before.includes(path)) return true;
  const result = await exec("/bin/sh", ["-c", `target=$1; shift
    for draft do
      if [ "$target" -ef "$draft" ]; then exit 0; fi
    done
    exit 1`, "check-drafts", path, ...before]);
  // If the selection changed while checking, ask the user to retry.
  return result.code !== 1 || JSON.stringify(before) !== JSON.stringify(paths());
}
