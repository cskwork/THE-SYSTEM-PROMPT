// Runs the generated shell scripts for real, in a throwaway HOME, against this checkout.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { promisify } from 'node:util';
import {
  appendFileSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync,
  rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AGENTS, DEFAULT_CHOICES, RULE_FILES, buildPlan, normalizeChoices } from '../docs/js/install-plan.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const contract = read('AGENTS.md');
const local = { base: pathToFileURL(root).href };
const all = { ...DEFAULT_CHOICES };

function sandbox(t) {
  const home = mkdtempSync(join(tmpdir(), 'system prompt '));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const project = join(home, 'project');
  mkdirSync(project);
  const run = (script) => execFileSync('bash', ['-c', script], { cwd: project, env: { ...process.env, HOME: home }, encoding: 'utf8' });
  const put = (path, text) => {
    mkdirSync(dirname(join(home, path)), { recursive: true });
    writeFileSync(join(home, path), text);
  };
  const get = (path) => readFileSync(join(home, path), 'utf8');
  const backups = (path) => (existsSync(dirname(join(home, path)))
    ? readdirSync(dirname(join(home, path))).filter((name) => name.includes('.bak-')) : []);
  return { home, project, run, put, get, backups };
}

/** A copy of the files the scripts download, so that a test can change or remove one. */
function edition(home) {
  const served = join(home, 'served');
  mkdirSync(served);
  for (const name of ['AGENTS.md', 'rules', 'archive']) cpSync(join(root, name), join(served, name), { recursive: true });
  return served;
}

const tree = (folder) => readdirSync(folder, { recursive: true }).sort();

test('install works in an empty home and every link reaches the prompt', (t) => {
  const box = sandbox(t);
  const plan = buildPlan(all, local);
  box.run(plan.install);
  for (const { path } of AGENTS) assert.equal(box.get(path), contract, path);
  for (const file of RULE_FILES) assert.equal(box.get(`.agents/rules/${file}`), read(`rules/${file}`), file);
  const report = box.run(plan.check).trim().split('\n');
  assert.equal(report.length, 1 + RULE_FILES.length + AGENTS.length);
  assert.ok(report.every((line) => line.startsWith('ok ')), report.join('\n'));
});

test('install keeps the files that were there and undo brings them back', (t) => {
  const box = sandbox(t);
  box.put('.claude/CLAUDE.md', 'my own rules\n');
  box.put('.agents/AGENTS.md', 'my old shared file\n');
  const plan = buildPlan(all, local);
  box.run(plan.install);
  assert.equal(box.get('.claude/CLAUDE.md'), contract);
  assert.equal(box.get(join('.claude', box.backups('.claude/CLAUDE.md')[0])), 'my own rules\n');
  assert.equal(box.get(join('.agents', box.backups('.agents/AGENTS.md')[0])), 'my old shared file\n');

  box.run(plan.undo);
  assert.equal(box.get('.claude/CLAUDE.md'), 'my own rules\n');
  assert.equal(existsSync(join(box.home, '.codex/AGENTS.md')), false);
  assert.deepEqual(box.backups('.claude/CLAUDE.md'), []);
});

test('installing twice changes nothing and makes no second backup', (t) => {
  const box = sandbox(t);
  box.put('.codex/AGENTS.md', 'mine\n');
  const { install } = buildPlan(all, local);
  box.run(install);
  box.run(install);
  assert.equal(box.backups('.codex/AGENTS.md').length, 1);
  assert.equal(box.backups('.agents/AGENTS.md').length, 0);
});

test('a shared file that was itself a link is replaced by a real file, not written through', (t) => {
  const box = sandbox(t);
  box.put('.codex/AGENTS.md', contract);
  mkdirSync(join(box.home, '.agents'));
  symlinkSync(join(box.home, '.codex/AGENTS.md'), join(box.home, '.agents/AGENTS.md'));
  box.run(buildPlan(all, local).install);
  assert.equal(lstatSync(join(box.home, '.agents/AGENTS.md')).isSymbolicLink(), false);
  assert.equal(box.get('.codex/AGENTS.md'), contract);
});

test('undo leaves files and links that this install did not make', (t) => {
  const box = sandbox(t);
  box.put('.claude/CLAUDE.md', 'mine\n');
  box.put('elsewhere.md', 'theirs\n');
  mkdirSync(join(box.home, '.codex'));
  symlinkSync(join(box.home, 'elsewhere.md'), join(box.home, '.codex/AGENTS.md'));
  box.run(buildPlan(all, local).undo);
  assert.equal(box.get('.claude/CLAUDE.md'), 'mine\n');
  assert.equal(readlinkSync(join(box.home, '.codex/AGENTS.md')), join(box.home, 'elsewhere.md'));
});

test('a failed download stops before anything is replaced, whichever file it is', (t) => {
  for (const missing of ['AGENTS.md', 'rules/domains/eval.md', 'rules/domains/git-workflow.md']) {
    const box = sandbox(t);
    box.put('.claude/CLAUDE.md', 'mine\n');
    box.put('.agents/AGENTS.md', 'old\n');
    const served = edition(box.home);
    rmSync(join(served, missing));
    const before = tree(box.home);
    const { install } = buildPlan(all, { base: pathToFileURL(served).href });
    const result = spawnSync('bash', ['-c', install], { cwd: box.project, env: { ...process.env, HOME: box.home } });
    assert.notEqual(result.status, 0);
    assert.deepEqual(tree(box.home), before, missing);
    assert.equal(box.get('.claude/CLAUDE.md'), 'mine\n');
    assert.equal(box.get('.agents/AGENTS.md'), 'old\n');
  }
});

test('undo after an update still brings back the file from before the first install', (t) => {
  const box = sandbox(t);
  box.put('.claude/CLAUDE.md', 'my own rules\n');
  box.put('.claude/CLAUDE.md.bak-by-hand', 'not ours\n');
  const served = edition(box.home);
  const plan = buildPlan(all, { base: pathToFileURL(served).href });
  box.run(plan.install);
  appendFileSync(join(served, 'AGENTS.md'), 'changed\n');
  box.run(plan.install);
  assert.equal(box.get('.claude/CLAUDE.md'), `${contract}changed\n`);
  box.run(plan.undo);
  assert.equal(box.get('.claude/CLAUDE.md'), 'my own rules\n');
  assert.deepEqual(box.backups('.claude/CLAUDE.md'), ['CLAUDE.md.bak-by-hand']);
  assert.equal(existsSync(join(box.home, '.codex/AGENTS.md')), false);
});

test('a project that already has AGENTS.md keeps its own', (t) => {
  const box = sandbox(t);
  const plan = buildPlan({ agents: [], project: true, rules: false }, local);
  box.put('project/AGENTS.md', 'project rules\n');
  assert.match(box.run(plan.install), /skipped .*AGENTS\.md already exists/);
  assert.match(box.run(plan.undo), /left /);
  assert.equal(box.get('project/AGENTS.md'), 'project rules\n');

  rmSync(join(box.project, 'AGENTS.md'));
  box.run(plan.install);
  assert.equal(box.get('project/AGENTS.md'), contract);
  box.run(plan.undo);
  assert.equal(existsSync(join(box.project, 'AGENTS.md')), false);
});

test('only the chosen agents are touched', (t) => {
  const box = sandbox(t);
  box.run(buildPlan({ agents: ['gemini'], rules: false }, local).install);
  assert.equal(box.get('.gemini/GEMINI.md'), contract);
  for (const path of ['.claude', '.codex', '.pi', '.agents/rules']) assert.equal(existsSync(join(box.home, path)), false, path);
});

test('no unix script contains a comment, which pasted zsh would run as a command', () => {
  for (const script of Object.values(buildPlan({ ...all, project: true }))) assert.doesNotMatch(script, /(^|\s)#/m);
});

test('windows scripts copy, back up and never link', () => {
  const plan = buildPlan({ ...all, project: true, shell: 'win' });
  assert.match(plan.install, /Copy-Prompt "\$HOME\\\.config\\opencode\\AGENTS\.md"/);
  assert.match(plan.install, /Move-Item \$to "\$to\.bak-\$stamp"/);
  assert.doesNotMatch(plan.install, /SymbolicLink/);
});

// PowerShell 7 also runs on Linux and macOS, and GitHub's ubuntu runner has it. Set PWSH to
// use another copy. Without it these tests are skipped here, but fail in CI.
const pwsh = process.env.PWSH || 'pwsh';
const skip = !process.env.CI && spawnSync(pwsh, ['-NoProfile', '-Command', 'exit 0']).status !== 0
  && 'PowerShell is not installed';

async function windowsBox(t) {
  const box = sandbox(t);
  const served = edition(box.home);
  const server = createServer((request, response) => {
    const file = join(served, request.url);
    response.writeHead(existsSync(file) ? 200 : 404).end(existsSync(file) ? readFileSync(file) : '');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const plan = (choices = {}, options = {}) => buildPlan({ ...all, shell: 'win', ...choices }, { base, ...options });
  const run = async (script) => (await promisify(execFile)(pwsh, ['-NoProfile', '-Command', script],
    { cwd: box.project, env: { ...process.env, HOME: box.home } })).stdout;
  return { ...box, served, plan, run };
}

test('windows: install, update, archived edition, undo', { skip }, async (t) => {
  const box = await windowsBox(t);
  const { install, check, undo } = box.plan();
  box.put('.claude/CLAUDE.md', 'my own rules\n');
  box.put('.claude/CLAUDE.md.bak-by-hand', 'not ours\n');
  assert.match(await box.run(undo), /^left .*CLAUDE\.md/);

  await box.run(install);
  for (const file of RULE_FILES) assert.equal(box.get(`.agents/rules/${file}`), read(`rules/${file}`), file);
  appendFileSync(join(box.served, 'AGENTS.md'), 'changed\n');
  await box.run(install);
  assert.equal(box.get('.codex/AGENTS.md'), `${contract}changed\n`);
  const report = (await box.run(check)).trim().split('\n');
  assert.ok(report.length === 1 + RULE_FILES.length + AGENTS.length && report.every((line) => line.startsWith('ok ')), report.join('\n'));

  const prompt = 'archive/AGENTS-2026-09-06-seven-step.md';
  await box.run(box.plan({ agents: ['claude'], rules: false }, { prompt }).install);
  assert.equal(box.get('.claude/CLAUDE.md'), read(prompt));

  await box.run(undo);
  assert.equal(box.get('.claude/CLAUDE.md'), 'my own rules\n');
  assert.deepEqual(box.backups('.claude/CLAUDE.md'), ['CLAUDE.md.bak-by-hand']);
  for (const { path } of AGENTS.slice(1)) assert.equal(existsSync(join(box.home, path)), false, path);
  assert.match(await box.run(undo), /^left .*CLAUDE\.md/);
  assert.equal(box.get('.claude/CLAUDE.md'), 'my own rules\n');
});

test('windows: an edited copy and a file equal to the old shared one are kept as backups', { skip }, async (t) => {
  const box = await windowsBox(t);
  const { install, undo } = box.plan();
  box.put('.agents/AGENTS.md', 'my shared rules\n');
  box.put('.claude/CLAUDE.md', 'my shared rules\n');
  await box.run(install);
  writeFileSync(join(box.home, '.codex/AGENTS.md'), 'edited\n');
  appendFileSync(join(box.served, 'AGENTS.md'), 'changed\n');
  await box.run(install);
  await box.run(undo);
  assert.equal(box.get('.claude/CLAUDE.md'), 'my shared rules\n');
  assert.equal(box.get('.codex/AGENTS.md'), 'edited\n');
});

test('windows: a failed download of a later file changes nothing', { skip }, async (t) => {
  const box = await windowsBox(t);
  box.put('.agents/AGENTS.md', 'old\n');
  box.put('.claude/CLAUDE.md', 'mine\n');
  rmSync(join(box.served, 'rules/domains/eval.md'));
  const paths = () => tree(box.home).filter((path) => /^\.(agents|claude|codex|gemini|config\/opencode|pi)/.test(path));
  const before = paths();
  await assert.rejects(box.run(box.plan().install), /404/);
  assert.deepEqual(paths(), before);
  assert.equal(box.get('.agents/AGENTS.md'), 'old\n');
  assert.equal(box.get('.claude/CLAUDE.md'), 'mine\n');
});

test('nothing selected means there is no plan', () => {
  assert.equal(buildPlan({ agents: [], project: false }), null);
});

test('saved choices from another version or damaged ones fall back safely', () => {
  assert.deepEqual(normalizeChoices(null), DEFAULT_CHOICES);
  assert.deepEqual(normalizeChoices('x'), DEFAULT_CHOICES);
  assert.deepEqual(normalizeChoices({ agents: ['pi', 'gone', 'claude'], shell: 'fish', rules: 'yes' }),
    { agents: ['claude', 'pi'], project: false, rules: true, shell: 'unix' });
  assert.deepEqual(normalizeChoices({ agents: [] }).agents, []);
});

test('the pages and the README show the same default script that the site generates', () => {
  const { install } = buildPlan(DEFAULT_CHOICES);
  assert.equal(read('sitebuild/content/install-default.sh').trimEnd(), install);
  assert.ok(read('README.md').includes(`\`\`\`bash\n${install}\n\`\`\``), 'README install block');
});

test('the archived pages show the script that installs the archived file', () => {
  const prompt = 'archive/AGENTS-2026-09-06-seven-step.md';
  const { install } = buildPlan({ ...DEFAULT_CHOICES, rules: false }, { prompt });
  const shown = `<pre id="script" tabindex="0" aria-label="Script">${install.replaceAll('&', '&amp;')}</pre>`;
  assert.ok(read('docs/archive/index.html').includes(shown), 'English page');
  assert.ok(read('docs/archive/ko.html').includes(shown.replace('"Script"', '"스크립트"')), 'Korean page');
});
