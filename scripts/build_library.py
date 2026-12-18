#!/usr/bin/env python3
"""Bundle the existing notes for offline reading, without third-party packages.

The chapter format is deliberately narrow: one H1, H2 Item headings, quoted
introductions/keywords and fenced cpp examples. Reject unsupported input rather
than silently dropping prose. The Markdown files remain the source of truth.
"""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def parse_chapter(path, book):
    text = path.read_text()
    lines = text.splitlines()
    match = re.fullmatch(r'# (.+) — Ch (\d+) (.+)（Item (\d+)–(\d+)）', lines[0])
    if not match or match[1] != book['title']:
        raise ValueError(f'Unexpected chapter title: {path}')
    number, title, first, last = int(match[2]), match[3], int(match[4]), int(match[5])
    items, intro = [], []
    current = None
    code = None
    for line in lines[1:]:
        if code is not None:
            if line == '```':
                current['blocks'].append({'kind': 'code', 'text': '\n'.join(code) + '\n'})
                code = None
            else:
                code.append(line)
        elif line == '```cpp' and current is not None:
            code = []
        elif line.startswith('## Item '):
            heading = re.fullmatch(r'## Item (\d+) — (.+)', line)
            if not heading:
                raise ValueError(f'Unexpected item heading: {path}: {line}')
            current = {'number': int(heading[1]), 'title': heading[2], 'keywords': [], 'blocks': []}
            items.append(current)
        elif line.startswith('> Keywords: ') and current is not None:
            current['keywords'] = re.findall(r'`([^`]+)`', line)
        elif line.startswith('> '):
            if current is None:
                intro.append(line[2:])
            else:
                current['blocks'].append({'kind': 'quote', 'text': line[2:]})
        elif line.strip():
            raise ValueError(f'Unsupported note format: {path}: {line}')
    if code is not None:
        raise ValueError(f'Unclosed code fence: {path}')
    if [item['number'] for item in items] != list(range(first, last + 1)):
        raise ValueError(f'Item range mismatch: {path}')
    if not all(item['keywords'] and item['blocks'] for item in items):
        raise ValueError(f'Missing keywords or content: {path}')
    return dict(id=f"{book['id']}/ch{number:02}", book=book['id'], number=number,
                title=title, first=first, last=last, intro=intro, items=items,
                path=path.relative_to(ROOT).as_posix())


def library_data():
    catalog = json.loads((ROOT / 'content/library.json').read_text())
    chapters = []
    for book in catalog['books']:
        paths = sorted((ROOT / 'notes' / book['id']).glob('ch*.md'))
        entries = [parse_chapter(path, book) for path in paths]
        numbers = [item['number'] for chapter in entries for item in chapter['items']]
        if numbers != list(range(1, book['items'] + 1)):
            raise ValueError(f"Incomplete or duplicate items: {book['id']}")
        if [c['number'] for c in entries] != list(range(1, len(entries) + 1)):
            raise ValueError(f"Nonsequential chapters: {book['id']}")
        chapters.extend(entries)
    if set((ROOT / 'notes').glob('*/*.md')) != {ROOT / c['path'] for c in chapters}:
        raise ValueError('Uncatalogued Markdown notes; update content/library.json')
    lesson_ids = {l['id'] for l in json.loads((ROOT / 'content/lessons.json').read_text())}
    chapter_ids = {c['id'] for c in chapters}
    for topic in catalog['topics']:
        if not set(topic['lessons']) <= lesson_ids or not set(topic['chapters']) <= chapter_ids:
            raise ValueError(f"Broken topic links: {topic['title']}")
    return {**catalog, 'chapters': chapters}


def bundle(data):
    return 'window.LIBRARY = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n'


def build():
    data = library_data()
    (ROOT / 'assets/library.js').write_text(bundle(data))
    print(f"Built {len(data['books'])} books, {len(data['chapters'])} chapters, "
          f"{sum(len(c['items']) for c in data['chapters'])} items")


if __name__ == '__main__':
    build()
