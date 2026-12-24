import json
import unittest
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
