"""Turns contract data and page copy into HTML. No file access."""
import re
from html import escape

from .contract import first_sentence


def inline(text):
    """Escape Markdown text and render `code` spans, the only inline markup the contract uses."""
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', escape(text, quote=False))


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def attribute(text):
    """A value for a double-quoted attribute. Line breaks survive in every browser as &#10;."""
    return escape(text).replace('\n', '&#10;')


def contract(sections, notes, copy):
    """The full contract, section by section. Each rule stands beside what it means in practice."""
    return '\n'.join(_section(section, notes, copy) for section in sections)


def _section(section, notes, copy):
    anchor = slug(section.title)
    name = copy['part_names'].get(section.title, section.title)
    original = '' if name == section.title else f' <span lang="en">{escape(section.title)}</span>'
    text = '\n'.join([f'## {section.title}', *(f'- {rule}' for rule in section.rules)])
    rows = ''.join(_rule(rule, f'{anchor}-{number}', f'{name} {number}', number, notes.get(rule), copy)
                   for number, rule in enumerate(section.rules, 1))
    return (
        f'<section class="part" aria-labelledby="{anchor}"><div class="head"><h3 id="{anchor}">{escape(name)}{original}</h3>'
        f'<p class="why">{copy["parts"].get(section.title, "")}</p>'
        f'<button type="button" class="take" data-copy="" data-then="rule" data-text="{attribute(text)}">'
        f'{copy["copy_part"].format(count=len(section.rules))}</button>'
        f'<p class="status" role="status" aria-live="polite"></p></div><ol>{rows}</ol></section>')


def _rule(rule, anchor, label, number, note, copy):
    aside = ''
    if note:
        aside = f'<p class="note"><span class="k">{copy["note_label"]}</span>{inline(note[copy["lang"]])}</p>'
        if copy['lang'] == 'ko':
            aside += f'<p class="translation"><span>{copy["translation_label"]}</span> {inline(note["translation"])}</p>'
        if note.get('record'):
            record = note['record'][copy['lang']]
            aside += (f'<p class="record"><a href="{copy["evidence_page"]}#{note["record"]["section"]}">'
                      f'{record["tested"]}</a> {record["untested"]}</p>')
    source = (
        f'<div class="source"><p class="rule" lang="en" id="{anchor}-text">{inline(rule)}</p>'
        f'<button type="button" class="take" data-copy="{anchor}-text" data-then="rule" data-text="{attribute("- " + rule)}" '
        f'aria-label="{copy["copy_rule"]}: {label}">{copy["copy_rule"]}</button>'
        f'<p class="status" role="status" aria-live="polite"></p></div>')
    # Korean readers get the meaning first and the English file second.
    cells = [f'<div class="meaning">{aside}</div>', source]
    if copy['lang'] == 'en':
        cells.reverse()
    return (f'<li id="{anchor}"><a class="num" href="#{anchor}" aria-label="{copy["rule_link"]} {label}">{number}</a>'
            f'{"".join(cells)}</li>')


def sheet(sections):
    """The short view of the file on the first screen: each heading and its first rules."""
    return '\n'.join(
        f'<p class="h">## {escape(section.title)}</p>'
        + ''.join(f'<p>- {inline(first_sentence(rule))}</p>' for rule in section.rules[:2])
        for section in sections)


def rule_files(files, copy):
    """Table rows for the files the contract reads on demand. `files` holds dicts."""
    head = copy['files_head']
    rows = []
    for item in files:
        url = f'https://github.com/cskwork/THE-SYSTEM-PROMPT/blob/main/rules/{item["path"]}'
        cells = [
            f'<a href="{url}"><code>{item["path"]}</code></a>',
            copy['files'].get(item['path'], escape(item['trigger'])),
            inline(item['override']) or copy['files_none'],
            copy['files_size'].format(words=f'{item["words"]:,}', language=copy['languages'][item['language']]),
        ]
        rows.append('<tr>' + ''.join(f'<td data-label="{name}">{cell}</td>' for name, cell in zip(head, cells)) + '</tr>')
    return '\n'.join(rows)


def fill(template, values):
    """Replace {{name}} and fail on a name that has no value, so no gap can ship."""
    def value(match):
        if match[1] not in values:
            raise KeyError(f'no value for {{{{{match[1]}}}}}')
        return str(values[match[1]])
    return re.sub(r'\{\{([\w.]+)\}\}', value, template)
