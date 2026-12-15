"""Refresh the same-mod copy that Herdr's relative import resolver requires."""
import argparse
from pathlib import Path
from shutil import copyfile

mods = Path(__file__).resolve().parents[1] / 'mods'
source = mods / 'clfc-diff'
dest = mods / 'clfc-editor/review'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
check = parser.parse_args().check
if not check:
    dest.mkdir(exist_ok=True)
    for script in source.glob('*.js'):
        copyfile(script, dest / script.name)
expected = {p.name: p.read_bytes() for p in source.glob('*.js')}
if not expected or expected != {p.name: p.read_bytes() for p in dest.iterdir()}:
    raise SystemExit('Embedded Diff differs. Check stale scripts and run python3 scripts/build.py.')
