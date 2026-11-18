# KolibriX Desktop

Offline desktop app (Tauri 2 + React + TypeScript): fill the KolibriX referral, preview it, save PDF/Word, print, open WhatsApp.

    pnpm install
    pnpm dev           # web UI only; save/print/WhatsApp need the desktop shell
    pnpm tauri dev     # desktop app
    pnpm test && cargo test --manifest-path src-tauri/Cargo.toml --lib
    pnpm tauri build   # installers (unsigned)

Docs: `docs/` (PROJECT_BRIEF, PRD, DECISIONS, IMPLEMENTATION_STATUS). Engine details: `src/document/README.md`.
Installers are unsigned; expect SmartScreen/Gatekeeper warnings until signing is set up (D-016).
