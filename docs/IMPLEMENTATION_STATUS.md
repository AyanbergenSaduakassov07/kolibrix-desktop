# Implementation status
Updated: 2026-11-18. Phase: V1 feature-complete on main (github.com/AyanbergenSaduakassov07/kolibrix-desktop). CI green (Windows + macOS + LibreOffice DOCX 2-page check). Windows installer verified to install, launch and render on a windows-latest runner (windows-smoke workflow). Unverified: real Word, real printers, offline WebView2, signing.

| Task | Owner | Branch / worktree | Status | Depends | Tests | Review | Integrated | Blockers |
|---|---|---|---|---|---|---|---|---|
| Docs set (BRIEF, PRD, ARCHITECTURE, TASKS, DECISIONS, TEST_PLAN) | Claude | — | drafted | — | — | critique folded in | n/a | owner approval (G0) |
| K-001 scaffold | Claude | feature/K-001-scaffold | done; macOS bundle built; Windows + CI unverified | G0 | typecheck/lint/test | self | no | — |
| K-010..012 domain | Codex | feature/K-010-domain | done, 23 tests | K-001 | pass | Claude partial (Opus pass owed) | merged into K-030 only | tag contract-v1 pending |
| K-030..K-034 UI | Claude | feature/K-030-ui | form, chart, exams, action bar, WA dialog, preview placeholder; 28 tests; screenshots 1100/1366/1920 inspected | K-010 | pass | none yet | no | preview needs PDF engine |
| K-020..K-025 PDF + DOCX engines | Codex | agent/document-engine | committed bf42077, merged into K-030; 46 tests total | K-010 | unknown | none | no | do not touch; review on commit |
| K-040 Rust commands + wiring | Claude | merged to main 0071d75 | export/print/whatsapp, live preview, CSP, Opus review fixes; 47 TS + 5 Rust tests; macOS .app builds and launches | K-030 | pass | Opus review done (0 high) | merged | Windows build, signing, Word fidelity, GUI export unverified |
| K-041 WhatsApp auto-attach (D-008 rev.2) | Claude | agent/whatsapp-attach | `share_whatsapp`: PDF→temp→clipboard (file), `whatsapp://send?phone&text` (web wa.me fallback), auto-paste (macOS System Events / Windows SendKeys), user presses Send | K-040 | 57 TS + 6 Rust pass; Windows code type-checked only | none | no | real WhatsApp run on Windows + macOS; macOS Accessibility prompt |
| K-042 WhatsApp paste hardening | Claude | main | macOS: CGEvent Cmd+V + full ad-hoc bundle signing (Accessibility grant matches app); U+200E-safe WhatsApp detection; Windows: Store-app/handler check before `whatsapp://` (wa.me fallback), physical Ctrl+V (Russian layout), 6 s settle on cold start; CI macOS → Intel runners | K-041 | 7 Rust + 2 Windows CI tests (paste into WhatsApp-titled window, no-app fallback); real WhatsApp on Windows not yet tested |

## Open owner answers (block G0)
D-005 FDI/clinician sign-off · D-006 catalog wording approval · D-007 mandatory fields · D-009 contacts/QR · D-016 offline WebView2 + signing · D-021 min macOS, Word versions, printers, support owner · WhatsApp consent practice.

## Tooling verified
Codex CLI 0.170.0 installed, logged in (ChatGPT). `codex exec` flags seen in `--help`: `-C`, `-s`, `--json`, `-o`, `--ephemeral`, `--skip-git-repo-check`, `review` subcommand. A real task run is not yet verified.

| K-050 two-branch form + auto-send | Claude | feature/two-branch-form | new template, branch picker, per-branch PDF/DOCX, auto-send Enter, CSP split, goldens regenerated; 60 TS + 8 Rust tests pass | K-042 | pass | pending | no (main merge needs owner OK) | real WhatsApp + Windows untested |
