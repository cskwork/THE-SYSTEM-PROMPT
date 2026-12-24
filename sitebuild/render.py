"""Turns contract data and page copy into HTML. No file access."""
import re
from html import escape

from .contract import first_sentence


def inline(text):
    """Escape Markdown text and render `code` spans, the only inline markup the contract uses."""
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', escape(text, quote=False))


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def contract(sections, notes, copy):
    """The full contract, section by section, with each rule beside its note."""
    lang = copy['lang']
    blocks = []
    for section in sections:
        anchor = slug(section.title)
        rows = []
        for number, rule in enumerate(section.rules, 1):
            note = notes.get(rule)
            aside = f'<p class="note"><span class="k">{copy["note_label"]}</span>{inline(note[lang])}</p>' if note else ''
            rows.append(
                f'<li id="{anchor}-{number}"><a class="num" href="#{anchor}-{number}" '
                f'aria-label="{copy["rule_link"]} {section.title} {number}">{number}</a>'
                f'<p class="rule" lang="en">{inline(rule)}</p>{aside}</li>')
        blocks.append(
            f'<section class="part" aria-labelledby="{anchor}"><h3 id="{anchor}" lang="en">{escape(section.title)}</h3>'
            f'<p class="why">{copy["parts"].get(section.title, "")}</p><ol>{"".join(rows)}</ol></section>')
    return '\n'.join(blocks)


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
