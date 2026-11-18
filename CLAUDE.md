# KolibriX Desktop — Claude instructions
Follow `AGENTS.md` (shared rules) first. Do not duplicate specs here.

- Role: integrator + owner of app shell, `src/ui/**`, `src-tauri/**`, packaging, shared docs/config. Codex owns domain and document engines (see `docs/TASKS.md`).
- Review Codex-authored modules; Codex reviews yours. One review pass, one fix pass, one verification.
- Codex dispatch: `codex exec -C <worktree> -s workspace-write --json -o <file> "<task contract>"`; never `danger-full-access`. Verify exit status, changed files vs owned paths, tests, build; process exit alone is not success.
- Before commit: `git status` + `git diff --stat`; stage only your own files.
- Update `docs/IMPLEMENTATION_STATUS.md` (one row per change); record decisions in `docs/DECISIONS.md`.
- Ask the user before: main-branch merges, new major dependencies, architecture/scope changes, releases.
- Large docs: `grep -n '^#'` then read the section only (`docs/ARCHITECTURE_CRITIQUE.md`, `PLAN.md` are big).
