#!/usr/bin/env python3
"""Generate docs/ from AGENTS.md, rules/ and sitebuild/."""
import hashlib
import json
import shutil
import sys
from html import escape
from pathlib import Path

from sitebuild import contract, render

ROOT = Path(__file__).resolve().parent
DOCS = ROOT / 'docs'
SOURCE = ROOT / 'sitebuild'
PAGES = (  # template, language, output
    ('home.html', 'en', 'index.html'),
    ('home.html', 'ko', 'ko.html'),
    ('evidence.html', 'en', 'evidence.html'),
    ('evidence.html', 'ko', 'evidence-ko.html'),
    ('404.html', 'en', '404.html'),
)


def read(path):
    return path.read_text(encoding='utf-8')


def load_rule_files():
    index = contract.parse_rule_index(read(ROOT / 'rules/domains/README.md'))
    shared = [contract.RuleFile('rules.md', '', ''), contract.RuleFile('domains/README.md', '', '')]
    result = []
    for item in shared + index:
        text = read(ROOT / 'rules' / item.path)
        result.append({'path': item.path, 'trigger': item.trigger, 'override': item.override,
                       'words': contract.word_count(text),
                       'language': 'ko' if contract.is_korean(text) else 'en'})
    return result


def asset_version():
    """Goes on the links to app.js and the stylesheets, so new HTML never uses an old cached one.

    The modules app.js imports and the archive assets carry no version: the browser cache decides."""
    digest = hashlib.sha256()
    for path in [*sorted(DOCS.glob('*.css')), DOCS / 'app.js', *sorted((DOCS / 'js').glob('*js'))]:
        digest.update(path.read_bytes())
    return digest.hexdigest()[:8]


def build_pages(prompt):
    sections = contract.parse_contract(prompt)
    notes, missing, unused = contract.match_notes(sections, json.loads(read(SOURCE / 'content/notes.json')))
    for rule in missing:
        print(f'Note missing in sitebuild/content/notes.json for: {rule[:70]}', file=sys.stderr)
    for rule in unused:
        print(f'Note no longer matches any rule: {rule[:70]}', file=sys.stderr)

    files = load_rule_files()
    shared = {
        'prompt': prompt,
        'version': asset_version(),
        'words': contract.word_count(prompt),
        'rules': sum(len(section.rules) for section in sections),
        'sections': len(sections),
        'sheet': render.sheet(sections),
        'install': escape(read(SOURCE / 'content/install-default.sh').rstrip(), quote=False),
        'compare': escape(read(SOURCE / 'content/compare.sh').rstrip(), quote=False),
    }
    for template, lang, output in PAGES:
        copy = json.loads(read(SOURCE / f'content/{lang}.json'))
        values = {key: value for key, value in copy.items() if isinstance(value, str)}
        values = {key: render.fill(value, shared) for key, value in values.items()}
        values |= shared | {
            'contract': render.contract(sections, notes, copy),
            'files': render.rule_files(files, copy),
            'ui': json.dumps(copy['ui'], ensure_ascii=False).replace('<', '\\u003c'),
        }
        layout = read(SOURCE / 'pages' / template)
        for part in ('head', 'header', 'footer'):
            layout = layout.replace(f'{{{{> {part}}}}}', read(SOURCE / f'pages/_{part}.html'))
        page = copy['pages'][template.removesuffix('.html')]
        values |= {key: render.fill(value, shared) for key, value in page.items()}
        (DOCS / output).write_text(render.fill(layout, values), encoding='utf-8')
        print(f'Generated docs/{output}')


def copy_sources():
    shutil.copyfile(ROOT / 'AGENTS.md', DOCS / 'AGENTS.md')
    for archive in (ROOT / 'archive').glob('*.md'):
        shutil.copyfile(archive, DOCS / 'archive' / archive.name)
    (DOCS / '.nojekyll').touch()
    # Keep the old corridor URL reachable as an explicitly archived experience.
    (DOCS / 'level.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=archive/level.html"><title>Previous prompt</title><a href="archive/level.html">Open the archived seven-step experience</a></html>\n')


if __name__ == '__main__':
    build_pages(read(ROOT / 'AGENTS.md'))
    copy_sources()
