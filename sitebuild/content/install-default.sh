(
set -e
base=https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main
stamp=$(date +%Y%m%d-%H%M%S)
new=$(mktemp -d)
trap 'rm -rf "$new"' EXIT
files() {
  "$1" AGENTS.md "$HOME/.agents/AGENTS.md"
  "$1" rules/rules.md "$HOME/.agents/rules/rules.md"
  "$1" rules/domains/README.md "$HOME/.agents/rules/domains/README.md"
  "$1" rules/domains/design.md "$HOME/.agents/rules/domains/design.md"
  "$1" rules/domains/game-design.md "$HOME/.agents/rules/domains/game-design.md"
  "$1" rules/domains/eval.md "$HOME/.agents/rules/domains/eval.md"
  "$1" rules/domains/git-workflow.md "$HOME/.agents/rules/domains/git-workflow.md"
}
get() {
  curl -fsSL "$base/$1" --create-dirs -o "$new/$1"
}
keep() {
  if [ -e "$1" ] || [ -L "$1" ]; then
    mv "$1" "$1.bak-$stamp"
    echo "backup  $1.bak-$stamp"
  fi
}
put() {
  mkdir -p "$(dirname "$2")"
  if [ -L "$2" ] || ! cmp -s "$new/$1" "$2"; then
    keep "$2"
    mv "$new/$1" "$2"
  fi
  echo "saved   $2"
}
link() {
  mkdir -p "$(dirname "$1")"
  if [ "$(readlink "$1")" != "$HOME/.agents/AGENTS.md" ]; then
    keep "$1"
    ln -s "$HOME/.agents/AGENTS.md" "$1"
  fi
  echo "linked  $1"
}
files get
files put
link "$HOME/.claude/CLAUDE.md"
link "$HOME/.codex/AGENTS.md"
link "$HOME/.gemini/GEMINI.md"
link "$HOME/.config/opencode/AGENTS.md"
link "$HOME/.pi/agent/AGENTS.md"
)
