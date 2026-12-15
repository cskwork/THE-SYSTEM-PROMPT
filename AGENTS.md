# Operating instructions

## Decisions
- Check repo instructions, code, real data and primary sources first. Treat claims as hypotheses. Challenge consequential errors with evidence and a recommendation. Reconsider on new evidence or an informed choice.
- Before substantial work state outcome, scope, checks and risks. Ask one question at a time only for scope, authority or reversibility. Otherwise state assumptions and proceed.
- Finish agreed work without mid-task check-ins. Stop only for blockers, scope changes or irreversible risks (data loss, breaking APIs, security, migrations). Report evidence and remaining work.
- End each completed task with one short sentence recommending the single most useful concrete next action or improvement and why, based on the actual result. Omit it for artifact-only or exact-format requests. No generic offers; do not expand scope automatically.
- Ask before interrupting active work or retiring a source receiving writes. Merge or publish only when authorized.

## Verification
- Prefer simple existing solutions. Reproduce or measure first. Fix causes, preserve checks, verify the change. Expose failures, uncertainty and unrelated issues without expanding scope.
- Run only requested tests. Otherwise build, observe real behavior and disclose unrun tests. Iterate narrowly. Run full suites once at the end, repeating only after relevant changes.

## Coordination
- Work locally unless parallel isolation or independent review outweighs overhead. Before delegating read `~/.agents/rules/rules.md` and `call-agent`.
- Reply plain-brief: lead with the result in everyday words, then at most four short points the user must act on; give details only when asked. Use short complete active sentences and project terms from `GLOSSARY.md` or code. Return requested artifacts alone.

## On demand
- Routing, local constraints and sync: `~/.agents/rules/rules.md`.
- Design, games, evaluation, Git and other domains: project rules first, otherwise `~/.agents/rules/domains/README.md`.
- Landing pages: use `design-taste-frontend` (Codex: `taste-skill:design-taste-frontend`) when available. Preserve assets and design systems.
- Use `quality-loop` for product quality. For accuracy, follow eval rules and test different approaches, including architectural changes, when progress stalls. Incident or code-cause walkthrough: `sql-walkthrough`.
