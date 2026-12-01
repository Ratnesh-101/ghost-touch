# Kiro Agents Tightening Note

Summary of changes applied to `.kiro/agents/gt-auditor.json`, `.kiro/agents/gt-reviewer.json`, `.kiro/agents/gt-fixer.json`, and `.kiro/agents/gt-writer.json`. All key names, `kiroUpgrade` blocks, and `"policies": ["read-only-shell"]` were preserved unchanged.

## All 4 Agent Files

- Removed the trailing fallback allow rules `{"capability": "fs_write", "effect": "allow"}` and `{"capability": "shell", "effect": "allow"}` (with no `match`) from `permissions.rules`.
- Retained the `.env` `fs_read` and `fs_write` deny rules and the trailing `{"capability": "fs_read", "effect": "allow"}` rule.

## `.kiro/agents/gt-auditor.json`

- `toolsSettings.write.allowedPaths`: replaced the temporary scratchpad path with `["docs/reports/**", "docs/reviews/**"]`.
- `permissions.rules` (`fs_write` allow rule): replaced the temporary scratchpad `match` path with `["docs/reports/**", "docs/reviews/**"]`.
- `permissions.rules` (trailing entries): deleted the unmatched `fs_write` allow and `shell` allow rules.
- Shell allow and deny rules were left unchanged.

## `.kiro/agents/gt-reviewer.json`

- `toolsSettings.write.allowedPaths`: replaced the temporary scratchpad path with `["docs/reports/**", "docs/reviews/**"]`.
- `permissions.rules` (`fs_write` allow rule): replaced the temporary scratchpad `match` path with `["docs/reports/**", "docs/reviews/**"]`.
- `permissions.rules` (trailing entries): deleted the unmatched `fs_write` allow and `shell` allow rules.
- Shell allow and deny rules were left unchanged.

## `.kiro/agents/gt-fixer.json`

- `description`: replaced `"No push, no secrets, shell limited to the project gates and path-scoped git."` with `"No commit or push, no secrets, shell limited to tsc, vitest and playwright."`.
- `prompt`: replaced `"Commit one task at a time with a 'kiro: T<n> ...' message and path-scoped git commits (git commit -m MSG -- PATH...). Never push, never run"` with `"Never run git add, commit or push: when a task is done, list the changed files and propose a kiro: T<n> ... commit message for the owner. Never run"`.
- `toolsSettings.shell.allowedCommands`: narrowed to `["npx tsc --noEmit", "npx vitest run( .*)?", "npx playwright test( .*)?"]` (removed `npm run build`, `git status( .*)?`, `git diff( .*)?`, `git add( .*)?`, `git commit( .*)?`).
- `toolsSettings.shell.deniedCommands`: added `"git add( .*)?"` and `"git commit( .*)?"` after `"git push( .*)?"`.
- `permissions.rules` (`shell` allow rule): set `match` to `["npx tsc --noEmit", "npx vitest run *", "npx vitest run", "npx playwright test *", "npx playwright test"]`.
- `permissions.rules` (`shell` deny rule): added `"git add *"`, `"git add"`, `"git commit *"`, `"git commit"` after `"git push"`.
- `permissions.rules` (trailing entries): deleted the unmatched `fs_write` allow and `shell` allow rules.
- Write paths (`toolsSettings.write.allowedPaths` and `fs_write` allow rule) were left unchanged.

## `.kiro/agents/gt-writer.json`

- `description`: replaced `"shell limited to read-only git and path-scoped commits."` with `"no shell, no commit."`.
- `prompt`: replaced `"Never push, never run git reset, clean, checkout or stash, never open .env files, and commit only with path-scoped git commit -m MSG -- PATH."` with `"You have no shell: never commit or push, take dates from docs/BUILD_LOG.md, and never open .env files."`.
- `tools` and `allowedTools`: removed `"shell"`.
- `toolsSettings`: deleted the `"shell"` block.
- `permissions.rules`: replaced the two `shell` allow/deny rules with a single `{"capability": "shell", "effect": "deny"}` rule; deleted the unmatched trailing `fs_write` allow and `shell` allow rules; kept the `fs_write` allow rule on `["docs/KIRO_WRITEUP.md", "docs/kiro-evidence/**", "docs/BUILD_LOG.md"]`.

## Missing / Non-Verbatim Sentences

- None. Every quoted sentence and passage in the instructions for `gt-fixer.json` and `gt-writer.json` matched the existing files verbatim.
