"""Build a disposable Files workspace or record terminal resize and left-arrow events."""
import argparse
import os
from pathlib import Path
import signal
import subprocess
import tempfile
import termios
import time
import tty


def workspace():
    root = Path(tempfile.mkdtemp(prefix='files-probe-'))
    repos = [root / 'single', root / 'large', *(root / 'parent' / f'p{i:02}' for i in range(20))]
    for repo in repos:
        repo.mkdir(parents=True)
        folders = [repo]
        if repo.name == 'p00':
            folders.append(repo / 'nested/lib/views')
        for folder in folders:
            folder.mkdir(parents=True, exist_ok=True)
            (folder / 'note.md').write_text('# Example\n\nPayment retry checklist\n\n- Preview\n- Save\n')
            (folder / 'code.js').write_text('function retry() {return 1;}\n')
        if repo.name == 'large':
            for i in range(420):
                (repo / f'z{i}.js').write_text('var a;\n')
        for args in [['init', '-q'], ['add', '.'], ['commit', '-qm', 'Demo']]:
            subprocess.run(['git', '-c', 'user.name=Demo', '-c', 'user.email=demo@example.org',
                            '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', *args],
                           cwd=repo, check=True)
    print(root)


def probe(tui):
    previous = termios.tcgetattr(0)
    with tempfile.NamedTemporaryFile(mode='w', prefix='files-events-', delete=False) as log:
        def resize(*_):
            width, height = os.get_terminal_size()
            print('size', time.time_ns(), width, height, file=log, flush=True)
            if tui:
                print('\033[H' + ''.join(f'{i:3} | review item {i} ' + '·' * max(1, width - 26)
                                         + '\033[K\r\n' for i in range(height - 2)), end='', flush=True)

        try:
            tty.setcbreak(0)
            if tui:
                print('\033[?1049h\033[2J', end='', flush=True)
            signal.signal(signal.SIGWINCH, resize)
            resize()
            pending = b''
            while key := os.read(0, 1):
                if key == b'q':
                    break
                pending = (pending + key)[-3:]
                if pending == b'\x1b[D':
                    print('left', time.time_ns(), file=log, flush=True)
                    print('ACK left', flush=True)
        finally:
            signal.signal(signal.SIGWINCH, signal.SIG_DFL)
            termios.tcsetattr(0, termios.TCSADRAIN, previous)
            if tui:
                print('\033[?1049l', end='')
            print(log.name)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['create', 'plain', 'tui'])
    mode = parser.parse_args().mode
    if mode == 'create':
        workspace()
    else:
        probe(mode == 'tui')
