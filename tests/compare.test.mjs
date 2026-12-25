// Runs the "compare it yourself" script of the evidence page: two equal folders, one with the prompt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url);
const online = 'https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/';
const script = readFileSync(new URL('sitebuild/content/compare.sh', root), 'utf8');

test('the only difference between the two folders is the prompt', (t) => {
  assert.ok(script.includes(`${online}AGENTS.md`));
  const place = mkdtempSync(join(tmpdir(), 'compare '));
  t.after(() => rmSync(place, { recursive: true, force: true }));
  const run = () => execFileSync('bash', ['-c', script.replace(online, root.href)], { cwd: place, encoding: 'utf8', stdio: 'pipe' });
  assert.match(run(), /ready/);
  const read = (path) => readFileSync(join(place, 'prompt-test', path), 'utf8');
  for (const file of ['config.py', 'client.py', 'README.md']) assert.equal(read(`with/${file}`), read(`without/${file}`));
  const contract = readFileSync(new URL('AGENTS.md', root), 'utf8');
  assert.equal(read('with/AGENTS.md'), contract);
  assert.equal(read('with/CLAUDE.md'), contract);
  assert.ok(!existsSync(join(place, 'prompt-test/without/AGENTS.md')));
  assert.throws(run, 'an existing prompt-test folder is left alone');
});
