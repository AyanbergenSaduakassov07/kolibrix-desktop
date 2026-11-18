# Implementation status
Updated: 2026-11-18. Phase: G0 approved 2026-11-18; implementation in worktrees (unmerged, unpublished).

| Task | Owner | Branch / worktree | Status | Depends | Tests | Review | Integrated | Blockers |
|---|---|---|---|---|---|---|---|---|
| Docs set (BRIEF, PRD, ARCHITECTURE, TASKS, DECISIONS, TEST_PLAN) | Claude | — | drafted | — | — | critique folded in | n/a | owner approval (G0) |
| K-001 scaffold | Claude | feature/K-001-scaffold | done; macOS bundle built; Windows + CI unverified | G0 | typecheck/lint/test | self | no | — |
| K-010..012 domain | Codex | feature/K-010-domain | done, 23 tests | K-001 | pass | Claude partial (Opus pass owed) | merged into K-030 only | tag contract-v1 pending |
| K-030..K-034 UI | Claude | feature/K-030-ui | form, chart, exams, action bar, WA dialog, preview placeholder; 28 tests; screenshots 1100/1366/1920 inspected | K-010 | pass | none yet | no | preview needs PDF engine |
| K-020..K-025 PDF engine | other Codex session | agent/document-engine (uncommitted) | in progress, not reviewed | K-010 | unknown | none | no | do not touch; review on commit |
| K-003/K-004/K-050S spikes | — | — | not started | K-001 | — | — | — | — |

## Open owner answers (block G0)
D-005 FDI/clinician sign-off · D-006 catalog wording approval · D-007 mandatory fields · D-009 contacts/QR · D-016 offline WebView2 + signing · D-021 min macOS, Word versions, printers, support owner · WhatsApp consent practice.

## Tooling verified
Codex CLI 0.170.0 installed, logged in (ChatGPT). `codex exec` flags seen in `--help`: `-C`, `-s`, `--json`, `-o`, `--ephemeral`, `--skip-git-repo-check`, `review` subcommand. A real task run is not yet verified.
