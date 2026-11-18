# KolibriX Desktop — shared agent rules (Claude + Codex)
Offline-first Tauri 2 + React + TS referral generator. Scope: `docs/PROJECT_BRIEF.md`. Requirements: `docs/PRD.md`. Architecture: `docs/ARCHITECTURE.md`. Decisions: `docs/DECISIONS.md` (wins over PLAN.md). Tasks/ownership: `docs/TASKS.md`. Tests: `docs/TEST_PLAN.md`. Read only the sections your task needs.

## Hard rules
- V1 scope only. Never add: accounts, backend, DB, history, prices, automatic WhatsApp, telemetry, network calls.
- Edit only the paths your task owns. Contracts (`src/domain/**` after tag `contract-v1`) are read-only unless the task says otherwise.
- Clinical content is copied from `docs/PRD.md` §Catalog exactly. Never rename, merge, "fix" or invent exam names, tooth meanings, or validation rules. Questions go in the handoff, not in code.
- Synthetic test patients only. No real names/phones in code, fixtures, logs, commits.
- No `console.*`/print of form values. No secrets in source. No shell execution from app code. No new dependency without a task-level approval.
- Tests first for non-trivial logic. Small files (<800 lines), small functions (<50 lines), immutable updates.
- Work only inside your assigned git worktree. No destructive git commands. Never merge to `main`; the integrator does.
- Finish with a handoff: files changed, commands run with results, deviations, open questions. Do not claim untested things work.

## Commands (filled in by K-001)
`pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm build` · `cargo check|test --manifest-path src-tauri/Cargo.toml` (Rust: `export PATH="$HOME/.cargo/bin:$PATH"`)
