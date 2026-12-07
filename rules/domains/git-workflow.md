# Git & PR workflow rules

Default conventions for branching, PR merge methods, and releases. Repository instructions (`CONTRIBUTING.md`, repo `AGENTS.md`, or branch protection settings) always override this file.

## Branches

- Work on short-lived branches created from the up-to-date default branch (`main`).
- Keep one logical change per branch; delete merged feature branches after integration.
- Never force-push shared or protected branches (`main`, `master`, `release/*`).

## PR merge method

- Follow the repository's configured merge method first. When none is stated, inspect recent history (`git log --merges -n 5 --oneline`) and match the repo's convention:
  - **Merge commit (`--no-ff`):** preserves feature-branch history and clean revert boundaries.
  - **Squash merge:** keeps linear history on repos with noisy WIP commits; write a clear final commit message.
  - **Rebase merge:** only when commits are already clean and atomic on non-shared branches.
- Fetch and integrate the latest target branch (`origin/main`) before merging.

## Pre-merge & release gates

- Run the required checks once against the integrated tree; report failures instead of merging.
- Scan the staged diff for secrets, keys, or private data before pushing or opening a PR.
- Merge, push, tag, or publish a release only when explicitly authorized.

## Team customization

Replace `~/.agents/rules/domains/git-workflow.md` with a regular file (not a symlink) to lock in team-specific branch prefixes, mandatory PR merge method, commit format, or reviewer rules across syncs.
