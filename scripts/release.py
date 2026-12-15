"""Validate the copy-ready tree, then archive only public runtime and documentation."""
import hashlib
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
subprocess.run([sys.executable, root / 'scripts/build.py', '--check'], check=True)


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def read(name):
    return json.loads((root / name).read_text())


names = set(read('upstream/SOURCES.json')['mapping'].values())
require(len(names) == 9 and names == {p.name for p in (root / 'mods').iterdir()}, 'Unexpected mod set')
for mod in names:
    require(mod.startswith('clfc-'), mod)
    read(f'mods/{mod}/mod.json')
layout = read('layouts/files-and-changes.json')
require(layout['link_handlers'] == ['clfc-links'], 'Unexpected link handler')
for scope in read('keys.json'):
    require(scope == 'layout:files-and-changes' or scope.split()[0] in {f'mod:{n}' for n in names}, scope)
for page in [*root.glob('*.md'), *root.glob('docs/*.md')]:
    for link in re.findall(r'\]\(([^)#]+)', page.read_text()):
        require('://' in link or (page.parent / link).is_file(), f'Broken link: {page.name} → {link}')

members = ['LICENSE', 'NOTICE', 'README.md', 'README.zh-CN.md', 'RECIPE.md', 'preview.png',
           'keys.json', 'CHANGELOG.md', 'layouts/files-and-changes.json', 'upstream/SOURCES.json',
           'upstream/NOTICE', 'mods/clfc-files/icons/LICENSE', 'scripts/build.py']
for folder, suffixes in [('mods', {'.svg', '.js', '.mjs', '.py', '.json'}), ('docs', {'.md', '.png', '.mp4', '.gif'})]:
    for f in (root / folder).rglob('*'):
        require(not f.is_symlink(), f'Unexpected link: {f}')
        if f.is_file() and f.relative_to(root).as_posix() not in members:
            require(f.suffix in suffixes, f'Unclassified file: {f}')
            require(f.name not in {'jsconfig.json', 'shared.json', 'settings.json'}, f'Runtime file: {f}')
            members.append(f.relative_to(root).as_posix())

out = root / 'dist/herdr-files-and-changes.zip'
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, 'w') as archive:
    for name in sorted(members):
        path = root / name
        require(path.resolve() == path, f'Unexpected link: {name}')
        entry = zipfile.ZipInfo('herdr-files-and-changes/' + name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
digest = hashlib.sha256(out.read_bytes()).hexdigest()
(out.parent / 'SHA256SUMS').write_text(f'{digest}  {out.name}\n')
print(f'{len(members)} files, {out.name}: {digest}')
