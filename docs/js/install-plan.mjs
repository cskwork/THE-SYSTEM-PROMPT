// Which commands install the prompt, check it and take it out again.
// Pure text in, text out: no DOM and no network, so the tests can run the real scripts.

export const RAW = 'https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main';

export const AGENTS = [
  { id: 'claude', path: '.claude/CLAUDE.md' },
  { id: 'codex', path: '.codex/AGENTS.md' },
  { id: 'gemini', path: '.gemini/GEMINI.md' },
  { id: 'opencode', path: '.config/opencode/AGENTS.md' },
  { id: 'pi', path: '.pi/agent/AGENTS.md' },
];

export const RULE_FILES = [
  'rules.md',
  'domains/README.md',
  'domains/design.md',
  'domains/game-design.md',
  'domains/eval.md',
  'domains/git-workflow.md',
];

export const SHELLS = ['unix', 'win'];

export const DEFAULT_CHOICES = {
  agents: AGENTS.map((agent) => agent.id),
  project: false,
  rules: true,
  shell: 'unix',
};

/** Accepts anything (old, damaged or missing saved data) and returns valid choices. */
export function normalizeChoices(value, fallback = DEFAULT_CHOICES) {
  const v = value && typeof value === 'object' ? value : {};
  return {
    agents: Array.isArray(v.agents)
      ? AGENTS.map((agent) => agent.id).filter((id) => v.agents.includes(id))
      : [...fallback.agents],
    project: typeof v.project === 'boolean' ? v.project : fallback.project,
    rules: typeof v.rules === 'boolean' ? v.rules : fallback.rules,
    shell: SHELLS.includes(v.shell) ? v.shell : fallback.shell,
  };
}

/**
 * Returns { install, check, undo }, or null when nothing is selected.
 * `prompt` is the file inside the repository that becomes ~/.agents/AGENTS.md.
 */
export function buildPlan(choices, { base = RAW, prompt = 'AGENTS.md' } = {}) {
  const { agents, project, rules, shell } = normalizeChoices(choices);
  if (!agents.length && !project) return null;
  const parts = {
    base,
    prompt,
    project,
    paths: AGENTS.filter((agent) => agents.includes(agent.id)).map((agent) => agent.path),
    rules: rules ? RULE_FILES : [],
  };
  return shell === 'win' ? windowsPlan(parts) : unixPlan(parts);
}

// The unix scripts carry no comments: zsh, the macOS default shell, does not accept
// them when a block is pasted into a terminal. The outer parentheses keep `set -e`
// and the helper functions out of the reader's own session.
function unixPlan({ base, prompt, project, paths, rules }) {
  const home = (path) => `"$HOME/${path}"`;
  const main = home('.agents/AGENTS.md');
  const lines = (...groups) => ['(', ...groups.flat(), ')'].join('\n');
  // Every file is downloaded before the first one is replaced, so a failed download changes nothing.
  const files = [[prompt, main], ...rules.map((file) => [`rules/${file}`, home(`.agents/rules/${file}`)])];

  const install = lines(
    'set -e',
    `base=${base}`,
    'stamp=$(date +%Y%m%d-%H%M%S)',
    'new=$(mktemp -d)',
    `trap 'rm -rf "$new"' EXIT`,
    'files() {',
    files.map(([name, path]) => `  "$1" ${name} ${path}`),
    '}',
    'get() {',
    '  curl -fsSL "$base/$1" --create-dirs -o "$new/$1"',
    '}',
    'keep() {',
    '  if [ -e "$1" ] || [ -L "$1" ]; then',
    '    mv "$1" "$1.bak-$stamp"',
    '    echo "backup  $1.bak-$stamp"',
    '  fi',
    '}',
    'put() {',
    '  mkdir -p "$(dirname "$2")"',
    '  if [ -L "$2" ] || ! cmp -s "$new/$1" "$2"; then',
    '    keep "$2"',
    '    mv "$new/$1" "$2"',
    '  fi',
    '  echo "saved   $2"',
    '}',
    paths.length ? [
      'link() {',
      '  mkdir -p "$(dirname "$1")"',
      `  if [ "$(readlink "$1")" != ${main} ]; then`,
      '    keep "$1"',
      `    ln -s ${main} "$1"`,
      '  fi',
      '  echo "linked  $1"',
      '}',
    ] : [],
    'files get',
    'files put',
    paths.map((path) => `link ${home(path)}`),
    project ? [
      `if cmp -s ${main} AGENTS.md; then`,
      '  echo "saved   $PWD/AGENTS.md"',
      'elif [ -e AGENTS.md ] || [ -L AGENTS.md ]; then',
      '  echo "skipped $PWD/AGENTS.md already exists"',
      'else',
      `  cp ${main} AGENTS.md`,
      '  echo "saved   $PWD/AGENTS.md"',
      'fi',
    ] : [],
  );

  const check = lines(
    'say() {',
    '  if [ "$1" = 0 ]; then echo "ok       $2"; else echo "MISSING  $2"; fi',
    '}',
    `[ -s ${main} ]; say $? ${main}`,
    rules.map((file) => `[ -s ${home(`.agents/rules/${file}`)} ]; say $? ${home(`.agents/rules/${file}`)}`),
    paths.map((path) => `[ "$(readlink ${home(path)})" = ${main} ]; say $? ${home(path)}`),
    project ? [`cmp -s ${main} AGENTS.md; say $? "$PWD/AGENTS.md"`] : [],
  );

  const undo = lines(
    paths.length ? [
      'undo() {',
      `  if [ "$(readlink "$1")" != ${main} ]; then`,
      '    echo "left      $1"',
      '    return',
      '  fi',
      '  rm -f "$1"',
      '  old=$(find "$(dirname "$1")/" -maxdepth 1 -name "$(basename "$1").bak-????????-??????" | sort | tail -n 1)',
      '  if [ -n "$old" ]; then',
      '    mv "$old" "$1"',
      '    echo "restored  $1"',
      '  else',
      '    echo "removed   $1"',
      '  fi',
      '}',
      paths.map((path) => `undo ${home(path)}`),
    ].flat() : [],
    project ? [
      `if cmp -s ${main} AGENTS.md; then`,
      '  rm -f AGENTS.md',
      '  echo "removed   $PWD/AGENTS.md"',
      'else',
      '  echo "left      $PWD/AGENTS.md"',
      'fi',
    ] : [],
  );
  return { install, check, undo };
}

// Windows copies instead of linking, because symlinks there need Developer Mode
// or an administrator terminal. A copy looks like any other file, so the install notes the
// hash of each edition it copies: Mine() tells those copies from files the user wrote.
function windowsPlan({ base, prompt, project, paths, rules }) {
  const win = (path) => path.replaceAll('/', '\\');
  const home = (path) => `"$HOME\\${win(path)}"`;
  const main = home('.agents/AGENTS.md');
  const files = [[prompt, main], ...rules.map((file) => [`rules/${file}`, home(`.agents/rules/${file}`)])];
  const lines = (...groups) => [
    '& {',
    ...['$ErrorActionPreference = "Stop"', ...groups.flat()].map((line) => `  ${line}`),
    '}',
  ].join('\n');
  const same = [
    'function Same($a, $b) {',
    '  (Test-Path $a) -and (Test-Path $b) -and ((Get-FileHash $a).Hash -eq (Get-FileHash $b).Hash)',
    '}',
  ];
  const mine = [
    `$log = ${home('.agents/installed.txt')}`,
    'function Mine($path) {',
    '  (Test-Path $path) -and (Test-Path $log) -and ((Get-Content $log) -contains (Get-FileHash $path).Hash)',
    '}',
  ];

  const install = lines(
    `$base = "${base}"`,
    '$stamp = Get-Date -Format "yyyyMMdd-HHmmss"',
    '$new = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid())',
    '$files = @(',
    files.map(([name, path]) => `  @{ name = "${name}"; to = ${path} }`),
    ')',
    same,
    paths.length ? mine : [],
    'function Put($from, $to) {',
    '  if (-not (Same $from $to)) {',
    '    New-Item -ItemType Directory -Force (Split-Path $to) | Out-Null',
    '    if (Test-Path $to) {',
    '      Move-Item $to "$to.bak-$stamp"',
    '      "backup  $to.bak-$stamp"',
    '    }',
    '    Copy-Item $from $to',
    '  }',
    '  "saved   $to"',
    '}',
    paths.length ? [
      'function Copy-Prompt($to) {',
      `  if ((Mine $to) -and -not (Same ${main} $to)) { Remove-Item $to }`,
      `  Put ${main} $to`,
      '}',
    ] : [],
    'try {',
    '  foreach ($file in $files) {',
    '    $part = Join-Path $new $file.name',
    '    New-Item -ItemType Directory -Force (Split-Path $part) | Out-Null',
    '    Invoke-WebRequest "$base/$($file.name)" -OutFile $part -UseBasicParsing',
    '  }',
    '  foreach ($file in $files) { Put (Join-Path $new $file.name) $file.to }',
    '} finally {',
    '  Remove-Item $new -Recurse -Force',
    '}',
    paths.length ? [
      `if (-not (Mine ${main})) { Add-Content $log (Get-FileHash ${main}).Hash }`,
      ...paths.map((path) => `Copy-Prompt ${home(path)}`),
    ] : [],
    project ? [
      `if ((Test-Path "AGENTS.md") -and -not (Same ${main} "AGENTS.md")) {`,
      '  "skipped $PWD\\AGENTS.md already exists"',
      '} else {',
      `  Copy-Item ${main} "AGENTS.md"`,
      '  "saved   $PWD\\AGENTS.md"',
      '}',
    ] : [],
  );

  const check = lines(
    same,
    'function Say($ok, $path) {',
    '  if ($ok) { "ok       $path" } else { "MISSING  $path" }',
    '}',
    `Say (Test-Path ${main}) ${main}`,
    rules.map((file) => `Say (Test-Path ${home(`.agents/rules/${file}`)}) ${home(`.agents/rules/${file}`)}`),
    paths.map((path) => `Say (Same ${main} ${home(path)}) ${home(path)}`),
    project ? [`Say (Same ${main} "AGENTS.md") "$PWD\\AGENTS.md"`] : [],
  );

  const undo = lines(
    project ? same : [],
    paths.length ? [
      ...mine,
      'function Undo($path) {',
      '  if (-not (Mine $path)) { return "left      $path" }',
      '  Remove-Item $path',
      '  $old = Get-ChildItem "$path.bak-????????-??????" | Sort-Object Name | Select-Object -Last 1',
      '  if ($old) {',
      '    Move-Item $old.FullName $path',
      '    "restored  $path"',
      '  } else {',
      '    "removed   $path"',
      '  }',
      '}',
      ...paths.map((path) => `Undo ${home(path)}`),
    ] : [],
    project ? [
      `if (Same ${main} "AGENTS.md") {`,
      '  Remove-Item "AGENTS.md"',
      '  "removed   $PWD\\AGENTS.md"',
      '} else {',
      '  "left      $PWD\\AGENTS.md"',
      '}',
    ] : [],
  );
  return { install, check, undo };
}
