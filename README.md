# THE-SYSTEM-PROMPT

한국어 사용자는 [한국어 번역](#한국어-번역-korean-translation)을 참고하세요.

[AGENTS.md](AGENTS.md) is the operating contract I give coding agents. It focuses on understanding the user's intent, agreeing on the outcome and scope, and verifying the result. The agent chooses how much planning, delegation, and investigation the task needs.

The contract keeps explicit boundaries around unrelated work, scope changes, data loss, public APIs, security, and migrations. It supplements each agent's existing instructions. It does not claim to improve performance without testing.

The rule for writing to the user adapts ideas from [attention-span](https://github.com/alexgreensh/attention-span) in our own words: answer first and never cut warnings or exact conditions.

The previous contract is preserved unchanged in [the seven-step archive](archive/AGENTS-2026-09-06-seven-step.md).

## Install

Back up existing files before running these commands, including `~/.agents/AGENTS.md` and `~/.agents/rules/rules.md`. The commands overwrite the canonical file and replace the listed links. Keep only the agents you use.

```bash
mkdir -p ~/.agents/rules ~/.claude ~/.codex ~/.gemini ~/.config/opencode ~/.pi/agent
curl -fsSL https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/AGENTS.md \
  -o ~/.agents/AGENTS.md
curl -fsSL https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/rules/rules.md \
  -o ~/.agents/rules/rules.md

ln -sfn ~/.agents/AGENTS.md ~/.claude/CLAUDE.md
ln -sfn ~/.agents/AGENTS.md ~/.codex/AGENTS.md
ln -sfn ~/.agents/AGENTS.md ~/.gemini/GEMINI.md
ln -sfn ~/.agents/AGENTS.md ~/.config/opencode/AGENTS.md
ln -sfn ~/.agents/AGENTS.md ~/.pi/agent/AGENTS.md
```

Gemini CLI reads `GEMINI.md`. On Windows, symlinks require Developer Mode or an administrator terminal. If you copy the file instead, update each copy when the contract changes.

Repository instructions and `~/.agents/rules/rules.md`, when present, provide project and domain guidance. The contract points to `rules.md`, `DESIGN.md`, `GAME_DESIGN.md`, and `EVAL.md` under `~/.agents/rules/` and agents read them on demand; nothing is imported at session start. Keep rules that only one PC needs in that PC's `rules.md`, not in `AGENTS.md`.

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

**판단 근거와 관문.** 먼저 살펴보고, 판단의 근거는 코드, 실제 데이터, 권위 있는 자료, 저장소 지침에 둡니다. 사용자의 말을 포함한 모든 주장은 가설로 다룹니다. 전제가 틀렸거나 더 나은 방법이 있으면 근거와 권고를 먼저 말하되, 결과를 바꾸는 것만 제기합니다. 새 근거나 사용자가 근거를 보고 내린 결정이 있을 때만 입장을 바꿉니다. 사소하지 않은 작업 전에는 결과, 범위, 성공 확인 기준, 주요 위험을 밝힙니다. 답에 따라 결과, 범위, 권한, 되돌리기 가능성이 실질적으로 달라질 때만 질문 하나를 하고 기다립니다. 작고 되돌릴 수 있는 작업은 가정을 밝히고 진행합니다. 동의를 받은 뒤에는 중간 확인이나 다음 단계 제안 없이 끝까지 마칩니다. 검사를 통과하면 멈추고, 막힘, 범위의 큰 변경, 데이터 손실, 공개 API 변경, 보안 위험, 승인되지 않은 마이그레이션이 있을 때만 일찍 멈추며 근거와 남은 일을 알립니다. 실행 중인 작업을 중단하거나 쓰기가 계속되는 원본을 폐기하기 전에는 확인을 받습니다. 병합이나 공개는 승인받았을 때만 합니다.

**품질과 검증.** 요구를 충족하는 가장 단순한 기존 방법을 고릅니다. 프로젝트의 기존 방식을 따르고, 실패를 분명히 드러내며, 호환성을 지키고, 범위 밖의 문제는 권고로 알립니다. 검사를 그대로 둔 채 근본 원인을 고칩니다. 테스트는 사용자나 저장소가 요구한 것만 돌리고, 그 밖에는 빌드하고 실제 동작을 확인한 뒤 테스트를 돌리지 않았다고 밝힙니다. 작업 중에는 가장 좁은 검사로 반복하고, 전체 테스트나 매트릭스는 끝에 한 번만 돌리며, 영향을 주는 변경 뒤에만 다시 돌립니다. 설치·업데이트·동기화는 각 클라이언트가 평소 진입점으로 실제로 불러오는 것을 확인하고, 설치 상태와 관찰한 동작을 나눠 보고합니다. 끝내기 전에 받는 사람의 눈으로 결과물을 다시 봅니다.

**위임과 답변.** 기본은 직접 구현합니다. 조각이 독립적이거나 독립 리뷰가 준비·검증 비용보다 이득일 때만 맡기고, 먼저 `~/.agents/rules/rules.md`와 `call-agent`를 읽습니다. 첫 문장에서 답하고, 작업을 건너뛴 사람도 읽을 수 있게 도메인 용어로 자연스럽고 온전한 문장을 씁니다. 바뀐 것, 해야 할 일, 경고만 본문에 두고, 경로·커밋·명령·버린 대안·검증의 한계·불확실한 점·함정은 `Details`로 옮깁니다. 요청받은 결과물은 그것만 돌려주고, 질문은 한 번에 하나만 합니다.

**필요할 때 읽는 문서.**
- 모델 배정과 이 PC의 제약: `~/.agents/rules/rules.md`
- 앱·웹 UI나 게임 디자인: 프로젝트의 `DESIGN.md`·`GAME_DESIGN.md`, 없으면 `~/.agents/rules/DESIGN.md`·`~/.agents/rules/GAME_DESIGN.md`
- 랜딩 페이지: 쓸 수 있으면 `design-taste-frontend`(Codex에서는 `taste-skill:design-taste-frontend`)를 기본으로 씁니다. 기존 자산, 디자인 시스템, 승인된 내용은 지키고, 그 키트와 마무리 관문은 프로젝트와 요청에 맞을 때만 씁니다. 아니면 프로젝트 디자인 지침을 따르고 쓸 수 있는 도구로 확인합니다.
- AI나 확률적 기능의 평가: `~/.agents/rules/EVAL.md`
- 점수 올리기 반복, 장애의 육하원칙 보고나 코드 원인 설명: 맞는 스킬(`quality-loop`, `sql-walkthrough`)을 불러옵니다.
