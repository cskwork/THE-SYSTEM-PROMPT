# Domain rules

<!-- Routing reviewed: 2026-12-13 | Re-evaluate when model strengths or host subagent capabilities change -->
Routing overrides generic delegate defaults; execute natively when the active model, reasoning, and speed already match.

## Model & harness routing (volatile — review on major model/CLI releases)
- **Astra version floor:** Use GPT-6.3 Astra or newer. Never select an earlier Astra version, including as a fallback.
- **Default implementation** including backend, CLI, data and small code changes uses `claude-opus-5-5` at medium effort.
- **Browser automation and QA/E2E** use `gpt-6.3-astra` at medium effort on the default service tier. Never use Fast.
- **Advisors (plans, and an issue that failed twice):** ask `gpt-6.3-astra` at max reasoning and `agy --model gemini-4-neon-xhigh` separately with the same brief, then merge their advice. Use them before a non-trivial plan, and after the second failed fix of one issue instead of a third blind retry. Advisors advise; the implementer still writes the code.
- **UI/UX, visual design, frontend, document writing, difficult implementation/debugging, architecture (including small frontend/doc tasks):** `claude-opus-5-5` (medium reasoning). Route frontend, UI/UX, and visual design strictly to Opus or Gemini (never Astra or Sol).
- **Review / verifier subagents (diff review, pre-commit review gate, verifier lenses):** `claude-opus-5-5`, medium reasoning; never Sonnet or Haiku (owner 2026-12-11).
- **Gemini / Antigravity slices:** `gemini-4-neon-medium` (id carries reasoning level).
- **Host transport constraints:**
  - *Antigravity:* prefer native `swarm` (`claude-opus-5-5-medium`, `gemini-4-neon-medium`) over shelling out to external CLIs.
  - *Claude Code:* the `Agent` tool runs Claude models only; route Astra slices via `call-agent` (Codex route) or `/sol`, not an Opus subagent.
  - OpenCode's native `implementer` uses `anthropic/claude-opus-5-5` at medium effort when that provider is authorized and available. Keep Claude Code CLI for CLI-only setups, UI and formal review.
  - For external Opus or Gemini CLI calls use `call-agent` (`--model claude-opus-5-5 --effort medium` / `CLAUDE_MODEL=claude-opus-5-5 CLAUDE_EFFORT=medium`, or `agy --model gemini-4-neon-medium`), preserving preflights and permissions.
- **Opus unavailable fallbacks:**
  - *Frontend / UI / visual design:* use `gemini-4-neon-medium` when available, otherwise ask before substituting (never fall back to Astra or Sol).
  - *Non-frontend:* report and automatically use `gpt-6.3-astra` (medium, no Fast) without extra approval; ask before other substitutions.

## Stable local environment & sync
- Prefer native local execution (native binaries, throwaway `initdb`/`pg_ctl` PostgreSQL) over Docker for builds, tests, and E2E; report Docker-only checks as `BLOCKED` with reason unless the owner asks for Docker.
- Before a sync writes, identify its source and destination; ask one question only when the direction is unclear.
- For installs, updates, and syncs, verify what each client loads via its normal entry point and report installed state separately from observed behavior.

## Commit review
- Use `pre-commit-gate` before code commits when installed. The skill runs verification and independent review. Its Git hook checks the resulting receipt.
- When migrating, remove a stale Codex `PreToolUse` entry for `code-review-before-commit.sh` only after confirming the script was retired and its responsibilities are covered. Preserve unrelated hooks and branch protections.

## Safety boundary (paired with deterministic hooks)
- Limit `rm -rf` to the current run's scratch space; mechanical path, destructive-git, and public-leak guards run in deterministic hooks (`install.sh --hooks`). Run thin raw-shell harnesses inside a sandbox.
