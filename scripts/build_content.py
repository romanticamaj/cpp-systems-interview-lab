#!/usr/bin/env python3
"""Build a local JS bundle: no fetch needed when opening index.html via file://."""
import json
import subprocess
from pathlib import Path
from build_library import build as build_library
ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    'ccia': ('C++ Concurrency in Action, 2nd ed.', 'anthonywilliams/ccia_code_samples', '作者官方', 'Boost Software License 1.0；見 upstream README'),
    'ostep-code': ('Operating Systems: Three Easy Pieces', 'remzi-arpacidusseau/ostep-code', '作者官方', '依各檔案與作者說明；未替上游重新授權'),
    'real-time-cpp': ('Real-Time C++, 4th ed. companion', 'ckormanyos/real-time-cpp', '作者官方', '主要為 Boost 1.0；部分檔案有其他授權，見各檔案'),
    'tlpi-dist': ('The Linux Programming Interface', 'bradfa/tlpi-dist', '第三方 distribution repo', '完整程式 GPLv3+；library LGPLv3+，見各檔案'),
    'tmplbook': ('C++ Templates — The Complete Guide, 2nd ed.', 'mpoullet/tmplbook', '第三方書籍範例 repo', '個人／教育用途依 README 授權；商用另需出版社許可'),
}
def build():
    lessons = json.loads((ROOT / 'content/lessons.json').read_text())
    manifest = []
    for key, (title, repo, provenance, license_) in SOURCES.items():
        folder = ROOT / 'upstream' / key
        sha = subprocess.check_output(['git', '-C', str(folder), 'rev-parse', 'HEAD'], text=True).strip()
        manifest.append(dict(key=key, title=title, repo=repo, provenance=provenance, license=license_, commit=sha, url=f'https://github.com/{repo}'))
    by_key = {s['key']: s for s in manifest}
    for item in lessons:
        file = item['codeFile']
        item['code'] = (ROOT / 'exercises' / file).read_text() if file else None
        for source in item['sources']:
            spec = by_key[source['repo']]
            local = f"upstream/{source['repo']}/{source['path']}"
            if not (ROOT / local).is_file():
                raise ValueError(f'Missing source: {local}')
            source['local'] = local
            source['url'] = f"{spec['url']}/blob/{spec['commit']}/{source['path']}"
    payload = dict(lessons=lessons, sources=manifest)
    (ROOT / 'assets/course.js').write_text('window.COURSE = ' + json.dumps(payload, ensure_ascii=False, indent=2) + ';\n')
    (ROOT / 'content/sources.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'Built {len(lessons)} lessons, {len(manifest)} pinned repositories')
    build_library()
if __name__ == '__main__':
    build()
