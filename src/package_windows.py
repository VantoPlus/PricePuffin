"""Assemble a local distribution from a clean checkout after npm ci --prefix src."""
from pathlib import Path
import hashlib
import json
import os
import tempfile
import time
import urllib.request
import zipfile

src = Path(__file__).resolve().parent
root = src.parent
version = json.loads((src / 'package.json').read_text())['version']
node = 'node-v24.24.0-win-x64'
output = Path.cwd() / f'PricePuffin-{version}.zip'


def runtime(directory, url, digest):
    target = directory / url.rsplit('/', 1)[1]
    if not target.exists():
        urllib.request.urlretrieve(url, target)
    if hashlib.sha256(target.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Invalid checksum for {target.name}')
    return target


with tempfile.TemporaryDirectory() as temp:
    cache = Path(os.environ.get('PRICEPUFFIN_CACHE', temp))
    cache.mkdir(exist_ok=True, parents=True)
    node_zip = runtime(cache, f'https://nodejs.org/dist/v24.24.0/{node}.zip',
                       '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc')
    python_zip = runtime(cache, 'https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip',
                         '52b9775fe08eb7344068fb2ea161482cd78fdccbbe921603271cd60aaaec5964')
    dep = src / 'node_modules/playwright-core'
    if json.loads((dep / 'package.json').read_text())['version'] != '1.62.1':
        raise ValueError('Run npm ci --prefix src')
    with zipfile.ZipFile(output, 'x', zipfile.ZIP_DEFLATED) as kit:
        stamp = time.gmtime(int(os.environ.get('SOURCE_DATE_EPOCH', time.time())))[:6]

        def put(name, data):
            entry = zipfile.ZipInfo(Path(name).as_posix(), stamp)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            kit.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED)

        def add(path, name):
            put(name, path.read_bytes())

        with zipfile.ZipFile(node_zip) as runtime_files:
            put('node.exe', runtime_files.read(node + '/node.exe'))
            put('NODE-LICENSE.txt', runtime_files.read(node + '/LICENSE'))
        add(python_zip, 'python-runtime.zip')
        for name in ('Install.cmd Install.ps1 monitor.js privacy.js logic.js network.js scanner.js public-suffixes.txt pages.js '
                     'traffic.js telegram.js tables.js pair.js i18n.js languages.gz '
                     'tables.pyz config.example.json').split():
            add(src / name, name)
        add(src / 'config.example.json', 'config.json')
        for file in sorted(dep.rglob('*'), key=lambda p: p.as_posix()):
            if file.is_file():
                add(file, file.relative_to(src))
        for name in ['price.xls', 'price.xlsx']:
            add(root / 'tests/fixtures' / name, 'fixtures/' + name)
        for name in ['README.md', 'LICENSE', '.github/workflows/verify.yml']:
            add(root / name, name)
        for folder, pattern in [('languages','README.*.md'), ('guides',f'GUIDE-{version}*.md'), ('guides','TELEGRAM*.md'), ('images','PricePuffin*.png'),
                                ('images','PricePuffin*.gif'), ('images/guide','*.svg')]:
            for file in sorted((root / 'docs' / folder).glob(pattern), key=lambda p: p.name):
                add(file, file.relative_to(root))
    with zipfile.ZipFile(output) as kit:
        if kit.testzip():
            raise ValueError('Damaged archive')
    print(output)
