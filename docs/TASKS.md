# Tasks (single owner per path, explicit reviewer, no "all" dependencies)
Detail per ticket (objective, details, acceptance, tests): `../PLAN.md` §15 — read only the ticket's own entry (`grep -n '^\*\*K-0xx'`). Deltas from decisions are listed here and win.
Concurrency rule: two coding agents never share a working directory; one worktree + branch `feature/<id>-<name>` per task at `../kolibrix-worktrees/<id>`.
Dispatch contract template (every task must fill all fields before dispatch): TASK ID · OWNER · OBJECTIVE · DEPENDENCIES · WORKTREE · FILES OWNED · FILES READ-ONLY · REQUIRED INTERFACES · IMPLEMENTATION REQUIREMENTS · ACCEPTANCE CRITERIA · TEST COMMANDS · DELIVERABLES · OUT-OF-SCOPE · REVIEWER.

## Gates
- **G0 (human):** approve docs set; answer D-005 (FDI), D-006, D-007, D-009, D-016, D-021; supply logo vector, hi-res map, Word versions, printer models.
- **G1:** `contract-v1` tag (K-010/011 merged and reviewed).
- **G2:** K-003, K-004, K-050S spikes pass → engines and UI may start.
- **G3:** clinician usability test K-082 on prototype → UI layout freeze.
- **G4:** signing decision (D-016) → release candidate.

## Ownership table
Owner A = Claude, B = Codex. Reviewer is always the other agent (or human where stated). Paths are exclusive writers.

| ID | Task | Owner | Paths owned | Depends | Reviewer |
|---|---|---|---|---|---|
| K-001 | Scaffold, toolchain, pinned versions, CI skeleton, AGENTS/CLAUDE | A | root configs, `.github/**`, `src-tauri/Cargo*`, `src/main.tsx`, `docs/versions.md` | G0(docs) | B |
| K-010 | Catalog (wording exact) | B | `src/domain/catalog.ts`, tests | K-001 | A |
| K-011 | Schema, normalizer, validation, filename | B | `src/domain/schema.ts`, `normalize.ts`, `filename.ts`, tests | K-010 | A |
| K-012 | Positional tooth model + printed-notation parser | B | `src/domain/tooth/**` | K-011 | A |
| — | **Tag `contract-v1`** | A | — | K-010..012 | — |
| K-020 | Brand assets (logo vector, QR decode, map, Montserrat + OFL) | B | `src/document/assets/**`, `licenses/**` | K-001 | A |
| K-003 | Spike: pdf-lib+PDF.js offline in both webviews | A | `spikes/pdf/**` | K-001 | B |
| K-004 | Spike: Rust-owned save/atomic write/print-open on both OSes | A | `spikes/io/**` | K-001 | B |
| K-050S | **Spike: worst-case populated A5 DOCX** (Word + LibreOffice, fonts, checkboxes) | B | `spikes/docx/**` | K-001 | A + human Word check |
| K-021 | Layout spec from template + polished-vs-strict mock for client | B | `src/document/layout/**`, `docs/layout.md` | K-020 | A |
| K-022..K-025 | PDF page 1/2, fit rules, semantic + golden tests | B | `src/document/pdf/**`, `tests/golden/**` | contract-v1, K-003, K-021 | A |
| K-050/051 | DOCX engine + verification | B | `src/document/docx/**`, `tests/docx/**` | contract-v1, K-050S | A |
| K-030..K-036 | Shell, forms, chart, preview, validation UX | A | `src/ui/**` | contract-v1 (fixtures until PDF lands), K-003 | B |
| K-040 | `export_document` Rust command + UI wiring | A | `src-tauri/src/export.rs`, `src/ui/actions/export*` | K-004, K-022 | B |
| K-041 | Open-for-print + temp cleanup | A | `src-tauri/src/print.rs` | K-040 | B |
| K-042 | WhatsApp semi-automatic (confirm dialog, `wa.me`, copy text) | A | `src-tauri/src/whatsapp.rs`, `src/ui/actions/whatsapp*` | K-011 | B |
| K-043 | Settings (opt-in doctor defaults only) | A | `src/ui/settings/**`, `src/domain/prefs.ts`* | K-030 | B |
| K-060 | Accessibility fixes | A | `src/ui/**` (after K-036) | K-036 | B |
| K-061 | Security + privacy review, process-attributed network test | B (review only, writes `docs/security.md`) | `docs/security.md` | K-040..K-043 | A |
| K-070/071 | Windows NSIS / macOS universal packaging | A | `packaging/**`, `src-tauri/tauri.conf.json` bundle section | K-036, K-050, K-061 | B |
| K-072 | Signing/notarization wiring | A | CI secrets docs | D-016 | human |
| K-080 | Platform test execution on real hardware | human + A | `docs/test-results.md` | K-070/071 | B |
| K-081 | Docs: install guides, doctor guide, release notes, limitations | A | `docs/guides/**` | K-080 | B |
| K-082 | Clinician usability test (≥5 doctors) | human | `docs/usability.md` | working prototype | — |
| K-090 | Release manifest + hashes | A | `release.json`, `SHA256SUMS` | K-080, K-081, G4 | B + human approval |
*`src/domain/prefs.ts` is created by A only after `contract-v1`; domain otherwise B's.

Shared files (`package.json`, lockfile, `tauri.conf.json`, `docs/**` except noted) have one writer: Claude (integrator).

## First safe batch (after G0 approval, `git init` + initial commit)
Parallel, disjoint paths: **K-001 (A)** first, then in parallel **K-010→K-011→K-012 (B)**, **K-020 (B, separate worktree)**, **K-050S (B, separate worktree)**; **K-003, K-004 (A)** once K-001 merges. Codex runs: `codex exec -C <worktree> -s workspace-write --json -o <result.md> "<task contract>"`; success = exit status + changed-file check against owned paths + tests green, never exit code alone. Cross-model review via `codex review` / `codex exec review` (flags to be confirmed on first use).
