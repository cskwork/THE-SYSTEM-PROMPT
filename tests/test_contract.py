import json
import re
import unittest
from html import unescape
from pathlib import Path

from sitebuild import contract, render

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = """# Title

## First part
- Do `this`. Then that.
- Wrapped rule
  goes on.

## Second
- Last rule
"""


class ContractTest(unittest.TestCase):
    def test_sections_and_wrapped_rules(self):
        first, second = contract.parse_contract(SAMPLE)
        self.assertEqual(first.title, 'First part')
        self.assertEqual(first.rules, ('Do `this`. Then that.', 'Wrapped rule goes on.'))
        self.assertEqual(second.rules, ('Last rule',))

    def test_text_outside_the_expected_shape_is_an_error(self):
        for text in ('## A\nplain paragraph', '- rule before any section'):
            with self.assertRaises(ValueError):
                contract.parse_contract(text)

    def test_every_rule_of_the_real_contract_is_kept(self):
        text = (ROOT / 'AGENTS.md').read_text(encoding='utf-8')
        rules = [rule for section in contract.parse_contract(text) for rule in section.rules]
        self.assertEqual(rules, [line[2:] for line in text.splitlines() if line.startswith('- ')])

    def test_an_edited_rule_loses_its_note(self):
        sections = contract.parse_contract(SAMPLE)
        notes = [{'rule': 'Last rule', 'en': 'x'}, {'rule': 'Old wording', 'en': 'y'}]
        matched, missing, unused = contract.match_notes(sections, notes)
        self.assertEqual(list(matched), ['Last rule'])
        self.assertEqual(len(missing), 2)
        self.assertEqual(unused, ['Old wording'])

    def test_rule_index_names_files_that_exist(self):
        index = contract.parse_rule_index((ROOT / 'rules/domains/README.md').read_text(encoding='utf-8'))
        on_disk = {f'domains/{path.name}' for path in (ROOT / 'rules/domains').glob('*.md')} - {'domains/README.md'}
        self.assertEqual({item.path for item in index}, on_disk)

    def test_language_and_first_sentence(self):
        self.assertTrue(contract.is_korean('평가 기준 LLM'))
        self.assertFalse(contract.is_korean('Design rules 한글'))
        self.assertEqual(contract.first_sentence('Do one. Do two.'), 'Do one.')
        self.assertEqual(contract.first_sentence('Reply plain: lead'), 'Reply plain')


class RenderTest(unittest.TestCase):
    def test_copy_buttons_carry_the_exact_lines_of_the_file(self):
        source = (ROOT / 'AGENTS.md').read_text(encoding='utf-8')
        for page in ('index.html', 'ko.html'):
            html = (ROOT / 'docs' / page).read_text(encoding='utf-8')
            copied = [unescape(text) for text in re.findall(r'data-then="rule" data-text="([^"]*)"', html)]
            parts = [text for text in copied if text.startswith('## ')]
            self.assertEqual('# Operating instructions\n\n' + '\n\n'.join(parts), source.rstrip(), page)
            self.assertEqual([text for text in copied if text.startswith('- ')],
                             [line for line in source.splitlines() if line.startswith('- ')], page)

    def test_every_rule_has_a_plain_note_and_its_record_exists(self):
        notes = json.loads((ROOT / 'sitebuild/content/notes.json').read_text(encoding='utf-8'))
        page = (ROOT / 'sitebuild/pages/evidence.html').read_text(encoding='utf-8')
        for note in notes:
            self.assertTrue(note['en'] and note['ko'] and note['translation'], note['rule'])
            if 'record' in note:
                self.assertIn(f'<section id="{note["record"]["section"]}">', page)

    def test_a_record_link_says_what_was_tested_and_what_was_not(self):
        notes = json.loads((ROOT / 'sitebuild/content/notes.json').read_text(encoding='utf-8'))
        records = [note['record'] for note in notes if 'record' in note]
        for page, lang in (('index.html', 'en'), ('ko.html', 'ko')):
            html = (ROOT / 'docs' / page).read_text(encoding='utf-8')
            shown = re.findall(r'<p class="record"><a href="[^"#]+#([^"]+)">(.+?)</a> (.+?)</p>', html)
            self.assertEqual(shown, [(r['section'], r[lang]['tested'], r[lang]['untested']) for r in records], page)
            self.assertEqual(len({tested for _, tested, _ in shown}), len(records), 'one general label for every record')

    def test_the_site_says_how_to_load_rules_while_the_prompt_only_names_the_path(self):
        # evidence/behavior-probes-2026-11-10.md: Claude Code did not open a file named by its path alone.
        line = '@~/.agents/rules/rules.md'
        self.assertNotIn(line, (ROOT / 'AGENTS.md').read_text(encoding='utf-8'),
                         'The prompt imports rules.md now: rewrite #load-rules and the installer note.')
        for page in ('index.html', 'ko.html', 'evidence.html', 'evidence-ko.html'):
            html = (ROOT / 'docs' / page).read_text(encoding='utf-8')
            self.assertIn(f'<pre id="import-line">{line}</pre>', html, page)
        for page in ('index.html', 'ko.html'):
            html = (ROOT / 'docs' / page).read_text(encoding='utf-8')
            option = html.split('name="rules"')[1].split('</fieldset>')[0]
            self.assertIn('href="#load-rules"', option.split('name="project"')[0], page)

    def test_both_languages_have_the_same_anchors_so_the_language_link_keeps_the_place(self):
        for english, korean in (('index.html', 'ko.html'), ('evidence.html', 'evidence-ko.html')):
            anchors = [re.findall(r' id="([^"]+)"', (ROOT / 'docs' / page).read_text(encoding='utf-8')) for page in (english, korean)]
            self.assertEqual(sorted(anchors[0]), sorted(anchors[1]))
            links = re.findall(r'href="#([^"]+)"', (ROOT / 'docs' / korean).read_text(encoding='utf-8'))
            self.assertLessEqual(set(links), set(anchors[1]))

    def test_inline_escapes_html_and_marks_code(self):
        self.assertEqual(render.inline('a < b & `x<y>`'), 'a &lt; b &amp; <code>x&lt;y&gt;</code>')

    def test_fill_fails_on_a_missing_value_and_does_not_fill_twice(self):
        with self.assertRaises(KeyError):
            render.fill('{{gone}}', {})
        self.assertEqual(render.fill('{{a}}', {'a': '{{b}}', 'b': 'no'}), '{{b}}')

    def test_both_languages_have_the_same_text_keys(self):
        def keys(value, path=''):
            if not isinstance(value, dict):
                return {path}
            return set().union(set(), *(keys(item, f'{path}.{key}') for key, item in value.items()))

        english, korean = (json.loads((ROOT / f'sitebuild/content/{lang}.json').read_text(encoding='utf-8')) for lang in ('en', 'ko'))
        # Korean also translates the triggers that English takes from rules/domains/README.md.
        self.assertEqual({key for key in keys(korean) - keys(english) if not key.startswith('.files.')}, set())
        self.assertEqual(keys(english) - keys(korean), set())


if __name__ == '__main__':
    unittest.main()
