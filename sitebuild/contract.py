"""Reads AGENTS.md and the rules index. Text in, data out: no files, no HTML."""
import re
from dataclasses import dataclass


@dataclass(frozen=True)
class Section:
    title: str
    rules: tuple


@dataclass(frozen=True)
class RuleFile:
    path: str
    trigger: str
    override: str


def parse_contract(text):
    """Split the contract into its `## ` sections. Every line must belong to one."""
    sections = []
    for line in text.splitlines():
        if not line.strip() or line.startswith('# '):
            continue
        if line.startswith('## '):
            sections.append((line[3:].strip(), []))
        elif line.startswith('- ') and sections:
            sections[-1][1].append(line[2:].strip())
        elif line.startswith('  ') and sections and sections[-1][1]:
            sections[-1][1][-1] += ' ' + line.strip()
        else:
            raise ValueError(f'AGENTS.md line does not fit "## section" and "- rule": {line!r}')
    return [Section(title, tuple(rules)) for title, rules in sections]


def parse_rule_index(text):
    """Read the domain table of rules/domains/README.md."""
    row = re.compile(r'^\| `[^`]+` \| (?P<trigger>[^|]+) \| (?P<override>[^|]+) \| \[`[^`]+`\]\((?P<file>[^)]+)\) \|$', re.M)
    return [RuleFile(f"domains/{m['file']}", m['trigger'].strip(), m['override'].strip())
            for m in row.finditer(text)]


def match_notes(sections, notes):
    """Pair each rule with its note. A note counts only while its `rule` text is still exact.

    Returns (notes by rule, rules without a note, notes without a rule), so an edited rule
    loses its explanation instead of keeping a wrong one.
    """
    rules = [rule for section in sections for rule in section.rules]
    by_rule = {note['rule']: note for note in notes}
    missing = [rule for rule in rules if rule not in by_rule]
    unused = [rule for rule in by_rule if rule not in rules]
    return {rule: by_rule[rule] for rule in rules if rule in by_rule}, missing, unused


def first_sentence(rule):
    return re.split(r'(?<=[.;:]) ', rule, maxsplit=1)[0].rstrip(';:')


def word_count(text):
    return len(text.split())


def is_korean(text):
    return len(re.findall('[가-힣]', text)) > len(re.findall('[A-Za-z]', text))
