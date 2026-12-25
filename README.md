# THE-SYSTEM-PROMPT

[![One AGENTS.md for every coding agent](docs/og.png)](https://cskwork.github.io/THE-SYSTEM-PROMPT/)

[Every rule explained](https://cskwork.github.io/THE-SYSTEM-PROMPT/#contract) · [Installer](https://cskwork.github.io/THE-SYSTEM-PROMPT/#install) · [Test records](https://cskwork.github.io/THE-SYSTEM-PROMPT/evidence.html) · [한국어 사이트](https://cskwork.github.io/THE-SYSTEM-PROMPT/ko.html) · [한국어 번역](#한국어-번역-korean-translation)

Coding agents such as Claude Code and Codex read an instruction file before they start work. [AGENTS.md](AGENTS.md) is the one I give them, so that I do not have to repeat “check first” or “do only what I asked” in every chat.

You can take [a single rule or the whole file](https://cskwork.github.io/THE-SYSTEM-PROMPT/#contract), see [which file to paste it into](https://cskwork.github.io/THE-SYSTEM-PROMPT/#where), or install it with the script below.

AGENTS.md is an operating contract. It focuses on understanding the user's intent, agreeing on the outcome and scope, and verifying the result. The agent chooses how much planning, delegation, and investigation the task needs.

The contract keeps explicit boundaries around unrelated work, scope changes, data loss, public APIs, security, and migrations. It supplements each agent's existing instructions. It does not claim to improve performance without testing.

The rule for writing to the user follows the plain-brief style, which adapts ideas from [wait-what](https://github.com/mattpocock/skills/tree/main/skills/productivity/wait-what) and [attention-span](https://github.com/alexgreensh/attention-span) in our own words: lead with the result in everyday words, add at most four short points the reader must act on, and give details only when asked.

The previous contract is preserved unchanged in [the seven-step archive](archive/AGENTS-2026-09-06-seven-step.md).

## Install

Paste this into a macOS or Linux terminal. It downloads the prompt and its rule files into `~/.agents`, then links each agent to that one copy. A file that is already there is renamed with a `.bak-` date, never overwritten. Run it again to update.

```bash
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
```

To choose your agents, get the Windows PowerShell version, check the result or undo it, use the [installer](https://cskwork.github.io/THE-SYSTEM-PROMPT/#install). It builds the same script.

Gemini CLI and Antigravity read `GEMINI.md`. On Windows, symlinks require Developer Mode or an administrator terminal, so the PowerShell version copies the file. Run it again when the contract changes.

Repository instructions always take precedence. The contract points on demand to two rule layers, so nothing is imported at session start:

- `~/.agents/rules/rules.md` holds machine-local rules (model routing, local environment limits, sync checks).
- `~/.agents/rules/domains/README.md` indexes domain-specific rule files under `~/.agents/rules/domains/` (ships with `design.md`, `game-design.md`, `eval.md`, and `git-workflow.md`). Add any domain your team needs (for example `backend.md`, `mobile.md`, `security.md`, or custom PR merge and branch rules in `git-workflow.md`) and list it in `domains/README.md` without editing `AGENTS.md`.

In [our test](evidence/behavior-probes-2026-11-10.md), Claude Code did not open `rules.md` from its path alone. To load it in every session, add `@~/.agents/rules/rules.md` to your own copy. The [site](https://cskwork.github.io/THE-SYSTEM-PROMPT/#load-rules) says where the line goes and what an update does to it.

## The site

GitHub Pages serves `docs/`. The pages are generated, so rebuild them after changing the contract, a rule file or the page content, and commit the result:

```bash
python3 build.py
python3 -m unittest discover -s tests
node --test tests/*.test.mjs
```

The tests need Python 3.9 or newer and Node 22 or newer. Nothing has to be installed. The Node tests run the real install scripts in a throwaway home folder. The Windows scripts need PowerShell 7 (`pwsh`, or its path in `PWSH`); without it those tests are skipped, except in CI.

| Path | What it holds |
|---|---|
| `sitebuild/pages/`, `sitebuild/content/` | Page structure, and the English and Korean text |
| `sitebuild/content/notes.json` | The explanation of each rule, its Korean translation, and `record`: the section of the evidence page, what that test covered and what it did not |
| `sitebuild/content/compare.sh` | The script that sets up a comparison with and without the prompt |
| `sitebuild/contract.py`, `sitebuild/render.py` | Reading the contract, and turning it into HTML |
| `docs/js/lang.js` | Opens the language chosen last, or the browser's language on a first visit |
| `docs/js/install-plan.mjs` | The install, check and undo scripts |
| `docs/archive/` | The September 2026 edition, edited by hand |

When you change a rule in `AGENTS.md`, the build warns that its note no longer matches and leaves the note out until you update `notes.json`. If you change the default install script, a test names the copies to update.

## 한국어 번역 (Korean translation)

아래는 [AGENTS.md](AGENTS.md)를 한국어 사용자가 이해하기 쉽도록 옮긴 **참고용 번역**입니다.

> **설치·교체에는 반드시 영어 원본을 쓰세요.** 위 [Install](#install) 명령은 영어 원본 `AGENTS.md`를 그대로 내려받습니다. 이 번역본을 에이전트 설정 파일(`CLAUDE.md`, `AGENTS.md`, `GEMINI.md` 등)에 넣지 마세요. 원본과 번역의 뜻이 다르면 영어 원본이 우선합니다.

### 운영 지침

**판단 근거와 관문.** 먼저 살펴보고, 판단의 근거는 코드, 실제 데이터, 1차 출처, 저장소 지침에 둡니다. 사용자의 말을 포함한 모든 주장은 가설로 다룹니다. 결과를 바꾸는 지점만 근거와 권고를 들어 반론하고, 새 근거나 사용자가 충분히 이해하고 내린 결정이 있을 때만 입장을 바꿉니다. 사소하지 않은 작업 전에는 결과, 범위, 확인 방법, 위험을 밝힙니다. 답에 따라 범위, 권한, 되돌리기 가능성이 달라질 때만 한 번에 질문 하나를 하고 기다리며, 그렇지 않으면 가정을 밝히고 진행합니다. 동의를 받은 뒤에는 작업 도중 확인을 구하지 않고 끝까지 마칩니다. 막힘, 범위 변경, 되돌리기 어려운 위험(데이터 손실, 호환성이 깨지는 API 변경, 보안, 마이그레이션)이 있을 때만 일찍 멈추고 근거와 남은 일을 알립니다. 작업을 마치면 실제 결과를 바탕으로 가장 유용한 구체적 다음 행동이나 개선 하나와 그 이유를 짧은 한 문장으로 권합니다. 결과물만 요청했거나 정확한 형식을 요청했으면 이 문장을 생략합니다. 막연한 제안은 하지 않고, 범위를 스스로 넓히지 않습니다. 실행 중인 작업을 중단하거나 쓰기가 계속되는 원본을 폐기하기 전에는 확인을 받습니다. 병합이나 공개는 승인받았을 때만 합니다.

**품질과 검증.** 가장 단순한 기존 방법을 고르고, 실패는 분명히 드러내며, 범위 밖의 문제는 범위를 넓히지 말고 보고합니다. 수정하기 전에 문제를 재현하거나 기준선을 측정하고, 검사를 약화하지 않은 채 근본 원인을 고친 뒤 변화를 증명하며, 확인하지 못한 주장은 가설로 표시합니다. 테스트는 요청받은 것만 돌리고, 그 밖에는 빌드하고 실제 동작을 확인한 뒤 테스트를 돌리지 않았다고 밝힙니다. 작업 중에는 가장 좁은 검사로 반복하고, 전체 테스트나 매트릭스는 끝에 한 번만 돌리며, 영향을 주는 변경 뒤에만 다시 돌립니다.

**위임과 답변.** 기본은 직접 구현합니다. 병렬 격리나 독립 리뷰가 준비·검증 비용보다 이득일 때만 맡기고, 먼저 `~/.agents/rules/rules.md`와 `call-agent`를 읽습니다. `plain-brief`(핵심만 쉽게) 방식으로 답합니다. 결과를 쉬운 말로 먼저 말하고, 사용자가 행동해야 할 짧은 항목을 네 개 이하로 덧붙이며, 세부는 물을 때만 줍니다. 한 문장에 한 가지 생각만 담아 짧은 능동문(ASD-STE100 쉬운 표현, 온전한 문법)으로 쓰고, `GLOSSARY.md`나 코드의 프로젝트 용어를 사용합니다. 요청받은 결과물은 그것만 돌려줍니다.

**필요할 때 읽는 문서.**
- 모델 배정, 이 PC의 제약, 설치·동기화 확인: `~/.agents/rules/rules.md`
- 도메인별 규칙(UI·UX, 게임 디자인, AI 평가, Git·PR 워크플로 등): 프로젝트의 규칙 파일(`DESIGN.md`, `GAME_DESIGN.md` 등)을 먼저 확인하고, 없으면 `~/.agents/rules/domains/README.md`에서 맞는 파일을 불러옵니다.
- 랜딩 페이지: 쓸 수 있으면 `design-taste-frontend`(Codex에서는 `taste-skill:design-taste-frontend`)를 사용하며 기존 자산과 디자인 시스템을 지킵니다.
- 제품 품질을 개선할 때는 `quality-loop`를 사용합니다. 정확도 개선이 목표라면 [평가 규칙](rules/domains/eval.md)을 따르고, 개선이 정체되면 구조 변경을 포함해 다른 접근법을 직접 검증합니다. 장애나 코드의 원인을 설명할 때는 `sql-walkthrough`를 사용합니다.
