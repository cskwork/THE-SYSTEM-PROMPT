# THE-SYSTEM-PROMPT

한국어 사용자는 [한국어 번역](#한국어-번역-korean-translation)을 참고하세요.

[AGENTS.md](AGENTS.md) is the operating contract I give coding agents. It focuses on understanding the user's intent, agreeing on the outcome and scope, and verifying the result. The agent chooses how much planning, delegation, and investigation the task needs.

The contract keeps explicit boundaries around unrelated work, scope changes, data loss, public APIs, security, and migrations. It supplements each agent's existing instructions. It does not claim to improve performance without testing.

The rule for writing to the user follows the [plain-brief](https://github.com/cskwork/skills/tree/main/skills/productivity/plain-brief) style, which adapts ideas from [wait-what](https://github.com/mattpocock/skills/tree/main/skills/productivity/wait-what) and [attention-span](https://github.com/alexgreensh/attention-span) in our own words: lead with the result in everyday words, add at most four short points the reader must act on, and give details only when asked.

The previous contract is preserved unchanged in [the seven-step archive](archive/AGENTS-2026-09-06-seven-step.md).

## Install

Back up existing files before running these commands, including `~/.agents/AGENTS.md` and `~/.agents/rules/rules.md`. The commands overwrite the canonical file and replace the listed links. Keep only the agents you use.

```bash
mkdir -p ~/.agents/rules/domains ~/.claude ~/.codex ~/.gemini ~/.config/opencode ~/.pi/agent
curl -fsSL https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/AGENTS.md \
  -o ~/.agents/AGENTS.md
curl -fsSL https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/rules/rules.md \
  -o ~/.agents/rules/rules.md
for f in README.md design.md game-design.md eval.md git-workflow.md; do
  curl -fsSL "https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/rules/domains/$f" \
    -o "$HOME/.agents/rules/domains/$f"
done

ln -sfn ~/.agents/AGENTS.md ~/.claude/CLAUDE.md
ln -sfn ~/.agents/AGENTS.md ~/.codex/AGENTS.md
ln -sfn ~/.agents/AGENTS.md ~/.gemini/GEMINI.md
ln -sfn ~/.agents/AGENTS.md ~/.config/opencode/AGENTS.md
ln -sfn ~/.agents/AGENTS.md ~/.pi/agent/AGENTS.md
```

Gemini CLI reads `GEMINI.md`. On Windows, symlinks require Developer Mode or an administrator terminal. If you copy the file instead, update each copy when the contract changes.

Repository instructions always take precedence. The contract points on demand to two rule layers, so nothing is imported at session start:

- `~/.agents/rules/rules.md` holds machine-local rules (model routing, local environment limits, sync checks).
- `~/.agents/rules/domains/README.md` indexes domain-specific rule files under `~/.agents/rules/domains/` (ships with `design.md`, `game-design.md`, `eval.md`, and `git-workflow.md`). Add any domain your team needs (for example `backend.md`, `mobile.md`, `security.md`, or custom PR merge and branch rules in `git-workflow.md`) and list it in `domains/README.md` without editing `AGENTS.md`.

## Landing page

The [English landing page](https://cskwork.github.io/THE-SYSTEM-PROMPT/) and [Korean landing page](https://cskwork.github.io/THE-SYSTEM-PROMPT/ko.html) live in `docs/`. Rebuild them after changing the contract or page content:

```bash
python3 build.py
```

Commit the generated files with the source changes. GitHub Pages serves the site from `docs/`. The pages link to the current contract and archived version, and their copy buttons copy the current English `AGENTS.md`.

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
