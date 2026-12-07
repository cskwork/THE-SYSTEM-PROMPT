# Domain rules index

On-demand domain standards loaded only when the task matches. Keeping domain rules here lets any developer or team add domains without bloating the always-loaded `AGENTS.md`.

## Precedence

1. **Project-local file** in the target repository (for example `DESIGN.md`, `GAME_DESIGN.md`, `EVAL.md`, `CONTRIBUTING.md`, or repo `AGENTS.md`).
2. **Machine-local override** saved as a regular file at `~/.agents/rules/domains/<domain>.md` (preserved as `KEPT` on sync).
3. **Shared default** linked from this folder (`~/.agents/rules/domains/<domain>.md`).

## Domains

| Domain | When to load | Project override | File |
|---|---|---|---|
| `design` | App/web UI, layout, typography, color, accessibility | `DESIGN.md` | [`design.md`](design.md) |
| `game-design` | Gameplay, game UI, art, audio | `GAME_DESIGN.md` | [`game-design.md`](game-design.md) |
| `eval` | AI, LLM, OCR, ranking, or probabilistic features | `EVAL.md` | [`eval.md`](eval.md) |
| `git-workflow` | Branching, PR merge method, release/tag conventions | `CONTRIBUTING.md`, repo `AGENTS.md` | [`git-workflow.md`](git-workflow.md) |

## Adding or customizing a domain

1. Create one Markdown file per domain: `rules/domains/<domain>.md` (examples: `backend.md`, `mobile.md`, `security.md`, `data.md`, `infra.md`).
2. Add one row to the table above with the exact trigger and project-override filename. `AGENTS.md` does not need editing.
3. For team- or PC-specific rules that should survive sync, replace the symlink at `~/.agents/rules/domains/<domain>.md` with a regular file (or place your custom file there directly).
