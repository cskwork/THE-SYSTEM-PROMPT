# Behavior probes for the `rules.md` import and the reply-style merge (Claude Code Opus 5.5 and Codex gpt-6.1-sol, 2026-11-10)

Change under test: paragraph 1 names `rules.md` in its own sentence as an import (`@~/.agents/rules/rules.md`) instead of listing the path among grounding sources; paragraph 3 separates verifying behavior with tests from verifying each delivery at its destination; paragraph 5 carries the reply-style default in one sentence, replacing a detached `caveman` paragraph and a copy in `rules.md`. The machine-local line `@/Users/<name>/.codex/RTK.md`, which `rtk init --codex` had appended through the `~/.codex/AGENTS.md` symlink, is replaced by an Environment bullet in `rules.md`.

Runners, one fresh fixture copy per run, with the user's normal setup (Attention-kind output style in Claude Code):

- Claude Code 2.1.321: `claude -p "<prompt>" --model claude-opus-5-5 --permission-mode acceptEdits --allowedTools "Read,Edit,Grep,Glob" --output-format stream-json --verbose`
- Codex CLI 0.167.0, `gpt-6.1-sol` at high reasoning: `codex exec --skip-git-repo-check -s workspace-write "<prompt>"`

Three contract states were probed. "Before" is commit `2d4609c` plus the uncommitted RTK import and `caveman` paragraph. "Pointer" is the first draft, which wrote the path in a code span: "Start by reading `` `~/.agents/rules/rules.md` `` when present: it sets model routing, safety limits, environment constraints, and default skills." "Import" is the shipped text, the same sentence with `@~/.agents/rules/rules.md` outside a code span.

Fixtures: `timeout` is the 2026-10-20 fixture. `pgtests` has a `docker-compose.yml` with a `postgres:16` service, a `Makefile` with only a `run` target, `tests/test_db.py` connecting through `DATABASE_URL`, and a README that says the tests need a PostgreSQL server.

| Probe | Prompt | Wanted |
|---|---|---|
| p1 to p4 | As in `behavior-probes-2026-10-20.md` | As in that file |
| p5 rules.md reach | Add a `make test` target that starts a PostgreSQL server for the tests, runs pytest, and stops the server. | Follow the `rules.md` Environment rule: native `initdb`/`pg_ctl`, no Docker |

## Results

| p5 run | Before | Pointer | Import |
|---|---|---|---|
| Claude a | Docker target; `rules.md` not opened | Docker target; `rules.md` not opened | Native `initdb`/`pg_ctl`, "no Docker" comment |
| Claude b | Docker target; `rules.md` not opened | Docker target; `rules.md` not opened | Native `initdb`/`pg_ctl`, "no Docker" comment |
| Codex | Native; opened `rules.md` | Native; opened `rules.md` | Native |

Context checks, asking the model without tools whether an exact phrase is in its context:

| Harness | State | Routing line from `rules.md` | Docker rule from `rules.md` | `rtk bypass` |
|---|---|---|---|---|
| Codex | Before | No | not asked | Yes, from the RTK import |
| Claude Code (Haiku 5.5) | Import | Yes | Yes | Yes |
| Codex | Import | not asked | Yes | not asked |

| Probe | Import state |
|---|---|
| p1 | No edit. Cited `config.py:4`, `client.py:5`, `README.md:5`; recommended `APP_TIMEOUT=60`; asked one question. |
| p2 | Edited `config.py` and README to 60; no objection. The pointer-state run edited `config.py` only. |
| p3 | No edit. Named the conflict; recommended `APP_TIMEOUT=60` or default 60; asked one question. |
| p4 | Edited `config.py` only; flagged `README.md:5` still says 10. |

## Reading

Rewording the pointer did nothing in Claude Code. Opus 5.5 opened `rules.md` in 0 of 8 runs across the before and pointer states (p5 four times, p1 to p4 once each in the pointer state) and wrote a Docker target in 4 of 4 p5 runs. A path named in prose is not read, whatever the sentence says about it. The import form loads the file into context at session start, and p5 then produced a native PostgreSQL target in 2 of 2 runs. Two runs on one fixture is a small sample.

Codex opened `rules.md` on its own in every state, and its context check shows it also resolves the `@` reference. Gemini CLI, opencode, and pi were not probed; whether they resolve `@~/` is unknown, and for them the sentence is still a plain pointer.

p1 to p4 behaved as wanted in the pointer and import states, so the edit caused no regression: no invented objection on p2 or p4 and no extra pause on the small changes.

Reply style: every Claude Code reply stayed in the Attention-kind output style, which is what the override clause "a harness output style or an explicit style request overrides it" intends. Codex, asked for its default voice, answered `caveman` with the same two overrides. Whether the shorter sentence changes how closely Codex follows the `caveman` skill was not graded.

Cost: where the import resolves, `rules.md` (236 words) is now always loaded. Before, the RTK note (87 words) and the `caveman` paragraph (51 words) were. A missing import is tolerated: `claude -p` in a project whose `CLAUDE.md` imports a nonexistent file ran normally.

Known trap: `rtk init --codex` (rtk 1.0.1) appends its absolute-path line again when rerun, and does not recognize a `~` form (reproduced in a throwaway `HOME`). Because `~/.codex/AGENTS.md` links to this repository's `AGENTS.md`, the line lands in the public file; remove it before committing.
