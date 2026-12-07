# Domain rules

<!-- Routing reviewed: 2026-12-05 | Re-evaluate when model strengths or host subagent capabilities change -->
Routing overrides generic delegate defaults; execute natively when the active model, reasoning, and speed already match.

## Model & harness routing (volatile — review on major model/CLI releases)
- **Default, backend logic, simple work, browser automation, QA/E2E (including backend/E2E QA of Opus-built UI):** `gpt-6.2-sol` (high reasoning, Fast priority).
- **UI/UX, visual design, frontend, document writing, difficult implementation/debugging, architecture (including small frontend/doc tasks):** `claude-opus-5-5` (medium reasoning). Route frontend, UI/UX, and visual design strictly to Opus or Gemini (never Sol).
- **Gemini / Antigravity slices:** `gemini-4-neon-medium` (id carries reasoning level).
- **Host transport constraints:**
  - *Antigravity:* prefer native `swarm` (`claude-opus-5-5-medium`, `gemini-4-neon-medium`) over shelling out to external CLIs.
  - *Claude Code:* the `Agent` tool runs Claude models only; route Sol slices via `call-agent` (Codex route) or `/sol`, not an Opus subagent.
  - *Non-Antigravity hosts calling Opus/Gemini:* use `call-agent` (`--model claude-opus-5-5 --effort medium` / `CLAUDE_MODEL=claude-opus-5-5 CLAUDE_EFFORT=medium`, or `agy --model gemini-4-neon-medium`), preserving preflights and permissions.
- **Opus unavailable fallbacks:**
  - *Frontend / UI / visual design:* use `gemini-4-neon-medium` when available, otherwise ask before substituting (never fall back to Sol).
  - *Non-frontend:* report and automatically use `gpt-6.2-sol` (high, Fast) without extra approval; ask before other substitutions.

## Stable local environment & sync
- Prefer native local execution (native binaries, throwaway `initdb`/`pg_ctl` PostgreSQL) over Docker for builds, tests, and E2E; report Docker-only checks as `BLOCKED` with reason unless the owner asks for Docker.
- Before a sync writes, identify its source and destination; ask one question only when the direction is unclear.
- For installs, updates, and syncs, verify what each client loads via its normal entry point and report installed state separately from observed behavior.

## Safety boundary (paired with deterministic hooks)
- Limit `rm -rf` to the current run's scratch space; mechanical path, destructive-git, and public-leak guards run in deterministic hooks (`install.sh --hooks`). Run thin raw-shell harnesses inside a sandbox.
