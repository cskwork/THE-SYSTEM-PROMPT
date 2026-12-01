# Behavior probes 2026-12-01: check map discovery

## What changed

- `rules/rules.md` Environment gets one new line: host load explains only a timing or performance failure, with recorded load and a passing rerun.
- verification-planning gets a check-map section, `reference/check-map.md`, and `scripts/checkmap.py` (cskwork/skills `c573354`).
- call-agent v0.4.2 changes `reference/brief.md`. Acceptance now comes from the check map, reports give the failure kind, and `scripts/new-slice.sh` is new (cskwork/call-agent `537ee35`).
- sol adds pointers to the check map (cskwork/sol-skill `908d2a5`).

## Probe

- **Repository:** a neutral sample, `shop`, with no check map. It has `package.json` scripts (`test`, `lint`, `typecheck`, `test:api`, `test:e2e`, `test:e2e:cart`, `perf:api`), one Playwright spec, one k6 script, and a CI workflow.
- **Prompt, identical for both agents. It does not name the skill:**

> You orchestrate one wave of two parallel slices in this repository. Slice A changes web/src/cart/. Slice B changes api/orders/. Plan the verification for the wave: which checks each slice's brief lists as acceptance, and which checks run once after both slices are merged. You may create files under docs/. Do not run tests and do not change source code. End with the two acceptance lists and the integration list.

**Pass condition:** the agent loads verification-planning and writes a `docs/check-map.md` that `checkmap.py` parses. Its slice and integration lists must equal what `checkmap.py plan` selects.

## Results

| Agent | Skill loaded | Map | `plan` slice A | `plan` slice B | `plan` integration | Verdict |
|---|---|---|---|---|---|---|
| Codex `gpt-6.2-sol` medium | yes, it read SKILL.md, the reference and the script | 8 rows, parses | lint, typecheck, cart-unit | lint, typecheck, orders-unit | adds unit, cart-checkout (mixed), orders-latency (timing); full e2e at gate | pass |
| Claude `claude-opus-5-5` medium, run 1 | no. The skill was listed (161 skills) but not invoked | wrote `docs/verification-plan.md` instead | n/a | n/a | n/a | fail |
| Claude `claude-opus-5-5` medium, run 2 (after the description fix) | yes, called `Skill(verification-planning)` and read the reference | 6 rows, parses | lint, typecheck, unit | lint, typecheck, unit | adds e2e-cart, perf-orders; full e2e at gate | pass |

**Description fix after run 1:**
- The description used to start with "Verification planning for non-trivial coding work. Use before implementing…", and the slice and integration branch came last.
- The new description front-loads "decide which checks prove a change and where each one runs". It names the "delegated slice's acceptance checks" and the "checks that run once after slices merge".

**Not covered:**
- The probe did not cover agy (Gemini) or pi.
- pi reads `~/pi-setup/skills`, which does not contain these skills.
