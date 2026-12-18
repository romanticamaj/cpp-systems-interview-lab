#!/usr/bin/env python3
"""Verify tutorial source fidelity and compile/run only the original examples.
Requires Python 3, Git, Node.js, and a C++17 compiler. Upstream listings are not built.
"""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from build_library import library_data, bundle as library_bundle

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / 'build'
def run(args, timeout=45):
    print('+', ' '.join(str(a) for a in args), flush=True)
    subprocess.run(args, cwd=ROOT, check=True, timeout=timeout)

def verify_content():
    lessons = json.loads((ROOT / 'content/lessons.json').read_text())
    sources = json.loads((ROOT / 'content/sources.json').read_text())
    bundle = (ROOT / 'assets/course.js').read_text()
    assert bundle.startswith('window.COURSE = ')
    course = json.loads(bundle.removeprefix('window.COURSE = ').rstrip().removesuffix(';'))
    assert len(lessons) == 12 and len({l['id'] for l in lessons}) == 12
    assert len(sources) == 5 and course['sources'] == sources
    for source in sources:
        folder = ROOT / 'upstream' / source['key']
        head = subprocess.check_output(['git', '-C', str(folder), 'rev-parse', 'HEAD'], text=True).strip()
        assert head == source['commit'], f"Rebuild content after updating {folder}"
        stage = subprocess.check_output(['git', 'ls-files', '--stage', str(folder.relative_to(ROOT))], cwd=ROOT, text=True)
        assert stage.startswith('160000 '), f'{folder} must be a real Git submodule'
        assert stage.split()[1] == head, f'Stage the updated submodule gitlink: {folder}'
    for lesson, rendered in zip(lessons, course['lessons']):
        for field in ['id', 'title', 'group', 'minutes', 'lead', 'goals', 'model', 'invariant', 'steps', 'pitfalls', 'exercise', 'qa', 'refs', 'codeFile']:
            assert lesson[field] == rendered[field], f'Stale content bundle: {lesson["id"]}/{field}'
        assert len(lesson['qa']) >= 2 and len(lesson['steps']) >= 3
        assert lesson['exercise']['criteria'] and lesson['invariant']
        if lesson['codeFile']:
            path = ROOT / 'exercises' / lesson['codeFile']
            assert rendered['code'] == path.read_text(), f'Displayed code differs from {path}'
        for source in rendered['sources']:
            assert (ROOT / source['local']).is_file(), source['local']
            spec = next(s for s in sources if s['key'] == source['repo'])
            assert f"/blob/{spec['commit']}/" in source['url']
    html = (ROOT / 'index.html').read_text()
    for asset in re.findall(r'(?:src|href)="(assets/[^\"]+)"', html):
        assert (ROOT / asset).is_file(), asset
    assert not re.search(r'<(?:script|link)[^>]+(?:src|href)="https?://', html)
    library = library_data()
    assert (ROOT / 'assets/library.js').read_text() == library_bundle(library), 'Stale notes bundle: run scripts/build_library.py'
    assert len(library['chapters']) == 23
    assert sum(len(c['items']) for c in library['chapters']) == 132
    print('library: 3 books, 23 chapters, 132 items, Markdown fidelity and topic links passed')
    print('content: 12 lessons, displayed source fidelity, pinned paths, 5 gitlinks and offline assets passed')

def main():
    verify_content()
    for file in ['assets/course.js', 'assets/library.js', 'assets/state.js', 'assets/app.js']:
        run(['node', '--check', file])
    run(['node', 'tests/state.test.cjs'])
    compiler = os.environ.get('CXX') or shutil.which('c++')
    if not compiler:
        raise SystemExit('No C++ compiler found. Set CXX to a C++17 compiler path.')
    BUILD.mkdir(exist_ok=True)
    safe = 0
    for source in sorted((ROOT / 'exercises').glob('*.cpp')) + [ROOT / 'tests/queue_test.cpp']:
        output = BUILD / source.stem
        run([compiler, '-std=c++17', '-Wall', '-Wextra', '-Wpedantic', '-Werror', '-pthread', str(source), '-o', str(output)])
        if source.name == '02_race_unsafe.cpp':
            print('SKIP RUN: intentionally undefined behavior; compile-only')
        else:
            run([str(output)], timeout=15)
            safe += 1
    print(f'PASS: {safe} safe C++ programs executed; 1 intentional UB program compile-only. Upstream code not executed.')
if __name__ == '__main__':
    try:
        main()
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, AssertionError) as exc:
        print(f'VERIFICATION FAILED: {exc}', file=sys.stderr)
        raise SystemExit(1)
