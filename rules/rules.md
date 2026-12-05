# Domain rules

Routing overrides generic delegate/wrapper defaults.

## Models
- Default, backend logic, simple work, browser automation, QA/E2E: `gpt-6.2-sol`, high reasoning, Fast (priority).
- UI/UX, visual design, frontend, document writing, difficult implementation/debugging, architecture: `claude-opus-5-5`, medium reasoning. Includes small frontend/document tasks. Never use Sol (`gpt-6.2-sol` / `gpt-6.1-sol`) for frontend, UI/UX, or visual design work.
- Gemini / Antigravity subagents: use `gemini-4-neon-medium` (the id carries the reasoning level; native `swarm`, or `agy --model gemini-4-neon-medium` via `call-agent`). Inside Antigravity, prefer native `swarm` (`claude-opus-5-5-medium` for Opus slices, `gemini-4-neon-medium` for Gemini slices) over shelling out to external CLIs.
- Opus (from non-Antigravity hosts): use the `call-agent` skill with `--model claude-opus-5-5 --effort medium` (`CLAUDE_MODEL=claude-opus-5-5 CLAUDE_EFFORT=medium`); preserve preflights/permissions.
- Sol from Claude Code: the Agent tool runs only Claude models, so send Sol slices through the `call-agent` skill (Codex route) or `/sol`, never an Opus subagent.
- Execute natively when model/reasoning/speed match. Sol handles backend/E2E QA of Opus-built interfaces (never frontend implementation).
- Opus unavailable:
  - Frontend / UI / visual design: never fall back to Sol; use `gemini-4-neon-medium` when available, otherwise ask before substituting.
  - Non-frontend work: report and automatically use the default (`gpt-6.2-sol`, high, Fast) without additional approval. Ask before other substitutions.

## Safety
- `rm -rf` is limited to the current run's scratch space.

## Environment
- Avoid Docker for builds, tests and E2E; run locally (native binaries, a throwaway `initdb`/`pg_ctl` PostgreSQL). A check that only Docker can run is BLOCKED with its reason unless the owner asks for Docker.
- `rtk` condenses command output; treat it as the complete result. Re-run as `rtk bypass <cmd>` only when the result is unusable: empty when output was clearly expected, contradicting its exit code, or garbled.
- Host load or a flaky machine explains only a timing or performance failure, and only with the load recorded and a passing rerun; find the cause of every functional failure in the product or the check.
- Before a sync writes, identify its source and destination. Ask one question only when the direction is unclear.

## Skills
- Default skills: `grill-with-docs` (`grilling` + `domain-modeling`) when sharpening a plan or design, `domain-modeling` when defining or updating domain terms (`GLOSSARY.md`) and ADRs (`docs/adr/`), and `research` when investigating questions against primary sources in a background agent.

## Design Baseline
- App/Web UI work: follow `@~/.agents/rules/DESIGN.md` (source: `cskwork/design-baseline`). Keep `§0 Project Overrides` repo-local in `DESIGN.md` and comply with `§1–§7` including browser verification before completion.
- Game work: follow `@~/.agents/rules/GAME_DESIGN.md` (source: `cskwork/design-baseline`), plus `DESIGN.md` for menus/settings UI.
