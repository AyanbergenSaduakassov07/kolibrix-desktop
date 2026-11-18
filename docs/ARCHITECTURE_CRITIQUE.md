# KolibriX Desktop — architecture critique

**Decision: NO-GO for implementation against the current plan.** This is a planning review, not a rejection of a desktop product. The supplied client brief describes a different core workflow, and no client-approved change of scope was supplied. Resolve that conflict before choosing a stack or assigning implementation tickets.

**Reviewed on 2026-11-18:** [PLAN.md](../PLAN.md), the rendered two pages of [1.pdf](../reference/1.pdf), text and metadata from [KolibriX_TZ.pdf](../reference/KolibriX_TZ.pdf), text from [Logoguide 2.pdf](<../reference/Logoguide 2.pdf>), the populated rows of [Прайс на 2026год.xlsx](<../reference/Прайс на 2026год.xlsx>), and the file listing of [Шрифты KolibriX.zip](<../reference/Шрифты KolibriX.zip>). `pdfinfo` confirms the form is two 419 × 595 pt pages with no AcroForm; `pdffonts` reports no fonts; `pdfimages` reports one 395 × 387 px map image. I did not decode its QR code or inspect the ZIP's EULA text independently.

**Evidence limit:** none of the ten requested files exists here: `docs/PROJECT_BRIEF.md`, `PRD.md`, `ARCHITECTURE.md`, `FORM_FIELD_INVENTORY.md`, `UI_UX_SPEC.md`, `DOCUMENT_ENGINE.md`, `SECURITY.md`, `TEST_PLAN.md`, `RELEASE_PLAN.md`, or `TASKS.md`. `docs/` did not exist before this critique. The sole plan calls an unspecified “master spec” authoritative (§2 C1), so its authority and the customer's acceptance criteria cannot be verified. No application source, Tauri configuration, build artifact, or test result exists in this folder. Statements below concern the *proposed design*, not an implemented app.

Severity means **Blocker** (decision or evidence needed before implementation), **High** (could prevent safe acceptance or distribution), **Medium** (material rework or usability risk), or **Low** (small avoidable cost). Each finding names a way to verify its correction.

## Executive assessment

Tauri 2 with a thin Rust shell, a single validated referral model, and separate PDF/DOCX renderers is a plausible architecture **if** the customer explicitly wants an offline form generator. The planned modules have reasonable boundaries. The main weaknesses are the unapproved scope reversal, unproved DOCX and print fidelity, undefined clinical tooth semantics, and a filesystem boundary described in terms that do not yet constitute a security design. The plan already marks many of these as proposals; the release gates sometimes allow those proposals to become defaults without the customer choosing them.

## Blockers

### B1 — Product definition conflicts with the client's brief

- **Severity:** Blocker.
- **Evidence:** [Client brief](../reference/KolibriX_TZ.pdf), pp. 1–4, requests a website usable on phone and computer, doctor accounts, administrator-managed prices/discounts, referral history, and patient WhatsApp delivery. [Plan](../PLAN.md) §§1–2 and C1 instead specifies one offline desktop window with no accounts, database, prices, or automatic delivery. The alleged superseding master spec was not supplied.
- **Impact:** A technically correct desktop app could fail the customer's primary goal: replacing paper referrals so the patient receives and presents a message. The 60-second form metric measures a different workflow.
- **Recommendation:** Obtain dated customer sign-off on a one-page product decision stating the intended user, device, recipient, delivery method, required data and acceptance journey. If the client still wants the brief's workflow, re-evaluate desktop versus web before implementation. If desktop is a separate pilot, name its narrower purpose and owner.
- **Verification:** Customer signs the decision and demonstrates the agreed end-to-end journey on a storyboard; each excluded brief requirement has an explicit disposition.

### B2 — Clinical tooth meaning is unresolved but manual FDI entry is planned

- **Severity:** Blocker.
- **Evidence:** [Form](../reference/1.pdf), p. 1, shows two rows of mirrored digits 8–1 | 1–8 with no jaw, anatomical side, or dentition labels. [Plan](../PLAN.md) §§2 D4 and 8 proposes positional keys, a provisional FDI mapping, and manual input such as `16, 26, 36`; §15 K-012 would implement it before client approval.
- **Impact:** A visually plausible selection may denote the wrong anatomical tooth, especially in a transmitted/printed referral. Visual and manual input could agree internally while both encode an unapproved mapping.
- **Recommendation:** Have a KolibriX clinician approve an annotated chart for adult/primary dentition, viewpoint, quadrants, tooth 8 handling, multiple teeth, and notation on the output. Until then, preserve only positions on the paper chart and do not expose FDI entry or FDI chips.
- **Verification:** Clinician signs 32 single-tooth mappings and sample mixed selections; round-trip tests cover all positions and both input methods against those signed examples.

### B3 — Required outputs and the meaning of “editable DOCX” are not agreed

- **Severity:** Blocker.
- **Evidence:** [Plan](../PLAN.md) §§1, 9, 15 K-050/K-051 promises an editable two-page DOCX resembling the fixed A5 PDF. The [client brief](../reference/KolibriX_TZ.pdf) asks for a digital referral and WhatsApp message, not a DOCX. The paper [form](../reference/1.pdf) is a dense two-page A5 design with 29 checkboxes and 32 tooth positions.
- **Impact:** DOCX may consume substantial effort and still paginate differently in Word, LibreOffice, or machines lacking the font; adding it may not solve the actual request.
- **Recommendation:** Confirm which file formats the customer must edit, distribute, print, and archive. Require a representative Word-rendered prototype of both pages *before* committing to DOCX as an acceptance requirement. If editable Word is optional, make PDF the first delivery gate.
- **Verification:** The customer edits a sample in the named Word versions, saves/reopens it, prints it, and approves both content and page count.

### B4 — No authoritative acceptance source or implementation baseline

- **Severity:** Blocker.
- **Evidence:** All ten named design documents are absent; [PLAN.md](../PLAN.md) labels itself “PLANNING ONLY” and §16 says the folder is not yet a Git repository. There are no app files or runnable checks here.
- **Impact:** Ticket acceptance, integration, and release decisions would rely on assumptions and cannot be independently audited against the requested document set.
- **Recommendation:** Supply or locate the approved brief and identify its version. Record the scope decision and reference artifacts in the project before turning K-001 onward into implementation work. Keep this critique separate from the original plan.
- **Verification:** A reviewer can trace every required output and critical clinical field from an approved source through a task and acceptance test.

## High-priority concerns

### H1 — Rust file-writing command needs a concrete authority model

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§4, 10, K-040 proposes `write_file(path, bytes)` and a Rust list of paths returned by a save dialog, but the dialog-to-command path binding, replay/expiry, overwrite behavior, symlink handling, and command inputs are unspecified. Tauri [capabilities](https://v2.tauri.app/reference/acl/capability/) constrain frontend IPC permissions; they do not automatically validate the arguments of an application-defined write command.
- **Impact:** A compromised webview or input error could overwrite unrelated user files, race an overwrite confirmation, or write to a path different from the one the doctor chose.
- **Recommendation:** Make the native side own the save dialog and write operation as one flow where practical. Otherwise issue a one-use Rust-held grant bound to the exact chosen path and validate it at write time. Define overwrite confirmation and atomic write semantics; reject paths supplied without a live grant. Keep the command unavailable to any remote webview.
- **Verification:** Native tests attempt arbitrary path, reused grant, changed extension, symlink/reparse point, concurrent overwrite, cancel, denied folder, and disk-full cases on Windows and macOS.

### H2 — “No patient data stored” is too absolute

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§1, 5, 10 proposes exported files named with patient names, a patient-named save path, and a print PDF in a per-user temp directory; it deletes temp files at exit/start. The user is also invited to open WhatsApp with the patient's name in a URL.
- **Impact:** Exported files, recent-file lists, backups, print spoolers, temp files after crashes, clipboard/history, and browser history can retain identifiers. The privacy claim may mislead staff and the customer.
- **Recommendation:** State a precise data lifecycle for draft memory, export, temp print, recent-file metadata, settings, clipboard, and WhatsApp. Default to a non-identifying filename. Create print temp files with user-only permissions and a bounded cleanup policy; explain that deletion cannot guarantee removal from backups, spoolers, or external apps.
- **Verification:** Inspect files and permissions before/after normal exit and forced crash on each OS; inspect app logs, settings, recent files, and test filename defaults.

### H3 — WhatsApp URL leaks patient identity and destination is unconfirmed

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§2 D12, 10, K-042 proposes `wa.me/77717570007` and patient name in URL text, while saying URLs may be logged. The [client brief](../reference/KolibriX_TZ.pdf), pp. 1, 4, instead describes sending to the *patient* with consent. The form only shows a KolibriX phone number; it does not prove that number accepts WhatsApp.
- **Impact:** The wrong party could be addressed, and patient identity could enter browser/WhatsApp history or service logs. The attachment is manual, so message and PDF may diverge.
- **Recommendation:** Resolve recipient and consent workflow with the customer. For any voluntary external handoff, keep patient identifiers out of the URL unless explicitly authorized; require a visible recipient/attachment confirmation and do not imply delivery occurred.
- **Verification:** Walk through actual recipient, consent and attachment with a doctor and patient; inspect the generated URL and browser history with a test identity.

### H4 — DOCX layout assumptions need proof, not an OOXML structure check

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§4 ADR-4/6 and 9 assumes Word checkbox content controls and font embedding, both marked unverified; K-050 tests ZIP/XML and LibreOffice conversion, while Word testing comes later. Word layout is affected by installed fonts, field editing and printer metrics.
- **Impact:** A valid `.docx` can open with shifted columns, missing glyphs, split tables or a third page. PDF visual goldens do not prove DOCX fidelity.
- **Recommendation:** Spike the actual DOCX library/API and produce a worst-case populated A5 file early. Treat font embedding as an unproved option; choose an available licensed fallback and specify what “editable” covers. Judge Word and LibreOffice separately.
- **Verification:** Open/save/reopen and print in the exact Word versions and machines the customer uses; compare page count, check states, tooth marks, long Cyrillic fields and changed text after editing.

### H5 — Ellipsis can remove clinical or identifying content

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §9 allows two lines, shrink then ellipsis for patient and doctor/clinic names, with a warning toast. The [form](../reference/1.pdf), p. 2, has two write-in lines per name block.
- **Impact:** The generated referral may silently lose a surname, clinic name or other data after a transient toast is dismissed; a visually clean two-page output would be factually incomplete.
- **Recommendation:** Do not export a truncated patient or clinician identity. Define explicit length/line limits with the customer, show the *actual export text*, and block export or use an approved overflow layout when it cannot fit. Test Cyrillic, mixed scripts, long unbroken words and unsupported glyphs.
- **Verification:** Extract text from generated PDF and DOCX and compare normalized full values to the input; visually inspect worst-case pages.

### H6 — Offline installation and signing gates contradict the product promise

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§1, 11–12, 15 K-070–072 describes offline use but chooses WebView2 `offlineInstaller` only if Windows 10 is added, and permits an unsigned pilot. Tauri documents [WebView2 installer modes](https://v2.tauri.app/distribute/windows-installer/), and Microsoft says [Smart App Control](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/overview) can block unknown unsigned binaries. Presence of WebView2 on a particular clinic PC has not been checked.
- **Impact:** A fresh or locked-down Windows 11 clinic machine may fail to install or launch while offline; unsigned binaries may be blocked. A signed binary can still receive SmartScreen friction.
- **Recommendation:** Define whether *installation* must work offline, not just use. Test a fresh offline target with the chosen WebView2 mode. Make signed/notarized production artifacts a release gate unless the customer explicitly accepts a constrained pilot and its install procedure.
- **Verification:** Fresh Win 11 x64 offline install and launch, Smart App Control on/off, standard-user install, plus signed macOS Intel/ARM install and Gatekeeper checks.

### H7 — Print path is a handoff, not a verified print operation

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§4 ADR-5, 9, 15 K-041 opens a temporary PDF in the OS default viewer. It correctly avoids claiming print success, but the app does not control the viewer, chosen paper, scaling, print margins or whether the patient file remains open.
- **Impact:** The doctor may print the wrong scale or leave a patient PDF in the viewer. A5-to-A4 scaling can make already-small text too small.
- **Recommendation:** Label the action “Open PDF for printing”; explain paper size and scale in the workflow. Prove A5 and A4 with the actual clinic printers and default viewers. Consider dropping the A4 output option if simple viewer scaling satisfies the client and remains legible.
- **Verification:** Print marked ruler/alignment samples from each supported OS/viewer/printer combination and inspect dimensions, clipping, grayscale and legibility.

### H8 — Clinical catalog and validation need owner decisions

- **Severity:** High.
- **Evidence:** [Plan](../PLAN.md) §§2 C6–C9 and 3 identifies discrepancies between the [paper form](../reference/1.pdf) and [price sheet](<../reference/Прайс на 2026год.xlsx>), including volume-specific studies and unmatched names. It proposes no cross-validation and requires only name plus one examination.
- **Impact:** The app could generate impossible or ambiguous combinations while passing validation. Correcting the printed typo or terminology without clinical approval can alter meaning.
- **Recommendation:** Have a KolibriX clinical owner approve the exact catalog, aliases, allowed/required combinations, and whether volume and teeth are mandatory for each study. Preserve source wording until approved.
- **Verification:** Table-driven cases from the clinician include valid, invalid and ambiguous referrals; each generated output matches the signed catalog.

## Medium- and low-priority concerns

### M1 — CSP and permissions are proposals, not an enforced boundary

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §10 lists CSP with `style-src 'unsafe-inline'`, `worker-src blob:`, and `script-src 'wasm-unsafe-eval'`, but no Tauri configuration exists. Tauri [CSP guidance](https://v2.tauri.app/security/csp/) says it is enabled only when configured. The plan does not show which PDF.js worker or library actually requires each exception.
- **Impact:** A permissive or missing release CSP increases the impact of frontend injection; guessed restrictions could break the preview only in packaged builds.
- **Recommendation:** Start with a packaged-build CSP tailored to measured asset/worker needs; remove unused exceptions. Define only needed commands for the main local webview and test rejected remote/origin access.
- **Verification:** Inspect release configuration and effective CSP; packaged preview works offline; an intentional disallowed script/network/IPC probe is blocked.

### M2 — “Zero outbound sockets” is not a valid app privacy test by itself

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §§10, 15 K-061 says a network capture should show zero outbound sockets, while the same app deliberately opens WhatsApp and may launch OS components that update independently.
- **Impact:** The test can fail for unrelated OS traffic or pass while the app makes an unobserved request; it does not distinguish app-originated traffic from explicit handoff.
- **Recommendation:** Specify “no app-initiated network traffic during local form/export/preview” and test with process attribution and blocked network. Test the explicit WhatsApp action separately.
- **Verification:** Capture process-attributed traffic across launch, editing, export and preview, then record the expected external handoff as a separate case.

### M3 — Golden-image tests can pass while content is wrong

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §§9, 15 K-025 uses PDF text assertions, pixelmatch and a blank-template overlay; §17 says both OSes run goldens with anti-alias tolerance. The source [form](../reference/1.pdf) has outlined text, so direct text comparison to it is unavailable.
- **Impact:** Pixel thresholds can hide misplaced marks or fail on harmless raster differences; a text assertion cannot prove spatial association with a checkbox or tooth.
- **Recommendation:** Pair visual baselines with semantic assertions on selected IDs and measured mark coordinates. Bless goldens on a controlled renderer/font version, and use human review for print fidelity.
- **Verification:** Deliberately swap two selected marks and confirm the suite fails; rerender identical fixtures on both target OSes and inspect differences.

### M4 — Preview may not represent the file actually exported

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §§4 ADR-3 and 15 K-035 debounces PDF generation and cancels stale renders; K-035's test uses a stub renderer. It does not specify how export waits for the latest validated form revision or handles preview errors.
- **Impact:** A doctor could edit a field and immediately export a different state from the visible preview.
- **Recommendation:** Give each form revision a generation ID; show when preview is stale, and export from the current validated snapshot. If preview generation failed, block or clearly disclose the failure before export.
- **Verification:** E2E test rapid edit → immediate export, two quick edits, renderer error and reset; compare extracted exported fields with the latest form state.

### M5 — Saved settings and reset behavior need one explicit contract

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §§2 D3, 6–7 and 10 permits remembered doctor details, stores a save folder, and says “New” clears everything. It does not distinguish persistent doctor defaults from the current patient form or specify whether the folder path is sensitive.
- **Impact:** A reset may erase the configured doctor or accidentally carry patient data into the next referral; paths may reveal user/clinic names in settings.
- **Recommendation:** Define precisely which fields repopulate after New, which stay in memory only, and which survive restart. Consider omitting folder persistence until a real workflow need is shown.
- **Verification:** New/restart scenarios for remember-doctor on/off; inspect persisted keys and values for patient identifiers.

### M6 — UI density and chart labels need clinician usability evidence

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §§6–8 packs parties, volumes, a 32-cell chart, 25 studies, preview and four actions into one window. The [paper form](../reference/1.pdf) itself has small A5 labels and no jaw labels. Preview becomes a separate tab below 1100 px; the 60-second metric is only a proposed test.
- **Impact:** Scrolling, tiny chart targets, hidden preview and ambiguous terms can slow referrals or increase selection errors. Roving focus and color-independent states help but do not establish clinical clarity.
- **Recommendation:** Prototype with doctors using common study combinations. Keep the checklist in clinical order, show a persistent selection summary, label jaws/viewpoint after approval, and test keyboard, screen-reader names and zoom at 150%/200%.
- **Verification:** Observe at least five clinicians on realistic cases, record time/errors/clicks and correct the top failures before freezing layout.

### M7 — Worktree ownership and task dependencies overlap

- **Severity:** Medium.
- **Evidence:** [Plan](../PLAN.md) §§14–16 gives Foundation `src-tauri/**` and K-070–072, but Release owns `packaging/**` while K-070/071 both edit packaging. PDF owns layout/assets while K-021 also writes `docs/layout.md`, which Release owns. K-061 writes `docs/security.md` under Release while UI/security fixes can touch UI. K-001 owns `docs/versions.md`, also under Release. K-060 owns fixes across `src/ui/**`, which UI already owns. K-090's “Deps: all” does not identify an auditable prerequisite set.
- **Impact:** Agents can edit the same paths, wait on unclear dependencies, or merge incomplete cross-module contracts. Review after tests pass is incompatible with the plan's statement that Codex never verifies its own output unless a separate test owner is assigned.
- **Recommendation:** Name a single owner per *file* and ticket, especially shared config/docs; designate an integrator to run tests and independent review. Express a DAG with explicit release gates, no “all” dependency, and record which tasks may use fixtures versus final contracts.
- **Verification:** Machine-check ticket graph for cycles and missing prerequisites; run a dry ownership assignment in which every changed path has exactly one writer and one reviewer.

### M8 — Several planned features are optional complexity

- **Severity:** Low.
- **Evidence:** [Plan](../PLAN.md) §§5–8, 15 adds patient-name filename toggle, default folder, remember-doctor settings, A4 re-embedding, shift/drag range selection, PDF.js preview and price aliases despite a narrow offline form goal. Some are already marked proposals.
- **Impact:** Each adds state, tests and support burden, and some create privacy or layout risk.
- **Recommendation:** After scope sign-off, keep only features that a clinician needs to complete and hand off a referral. Prefer native save dialog, simple tooth toggles and a single paper size initially; add settings and shortcuts only after observed need. Keep an accurate preview if doctors rely on it to catch errors.
- **Verification:** Clinicians can complete the agreed journey without the removed options; no acceptance criterion depends on them.

## Recommended architecture corrections

1. **Rebase on an approved product decision.** If the customer confirms the portal/WhatsApp workflow in the brief, this desktop design is the wrong primary architecture and needs a fresh data, authentication and delivery design. If the offline generator is approved as a separate product, keep Tauri 2 provisionally and prove it on the target hardware.
2. **Keep one validated referral model and two output adapters only if both outputs are required.** Freeze catalog and tooth semantics after clinician sign-off. PDF remains the controlled print artifact; DOCX has its own compatibility acceptance, not a promise of pixel equality.
3. **Put file authority in the native shell.** The webview requests an export; native code selects the destination and writes the bytes. Narrow Tauri capabilities to the local main webview. Treat CSP, openers and custom commands as separate boundaries.
4. **Define an honest privacy contract.** The app need not keep an internal patient database, but exported, printed and externally shared files persist outside it. Make identifying filenames opt-in if needed, and document exactly what is stored.
5. **Move risk spikes before parallel build.** Prove Win/mac PDF.js, Cyrillic PDF, Word DOCX, offline Windows install, native save/overwrite and actual printer output before full UI and document implementation.

## Missing requirements and decisions

| Decision needed | Why it matters | Owner / evidence to obtain |
|---|---|---|
| Is this a replacement for the supplied website brief or a separate offline pilot? | Determines platform, data store and delivery workflow. | Client product owner; signed scope and journey. |
| Who receives the referral, in what channel, and with what consent? | Determines WhatsApp behavior and patient-data transfer. | Client operations and counsel; sample message and consent process. |
| Which PDF/DOCX/print outputs are mandatory, and who edits Word files? | Determines renderer and compatibility work. | Clinicians; signed samples. |
| Exact tooth notation, chart orientation, primary teeth and study combinations? | Prevents clinical misinterpretation. | Clinical lead; annotated chart and cases. |
| Required fields, maximum lengths, and handling of text that does not fit? | Prevents incomplete output. | Clinical lead; sample extreme names. |
| Contact details, map rights, QR destination, logo assets, fonts and typo corrections? | Prevents wrong or unlicensed printed material. | Brand/operations owner; original assets and approval. |
| Actual Windows/macOS versions, device policies, Word versions, printers and offline-install requirement? | Determines packaging and test matrix. | IT owner; device inventory. |
| Certificate owner, signing budget, distribution/update/support channel? | Determines deployability and incident response. | Client legal/IT owner. |
| Data retention and access rules for exported, printed and shared referrals? | Defines patient-data obligations. | Client counsel and operations; written policy. |

## Risk register

| Risk | Probability | Impact | Retirement gate |
|---|---|---|---|
| R1 Scope mismatch (B1/B4) | High | Critical | Signed product decision before K-001. |
| R2 Wrong tooth or study (B2/H8) | Medium | Critical | Clinician-signed chart/catalog and case tests before model freeze. |
| R3 DOCX differs or fails in Word (B3/H4) | High | High | Real Word prototype before full DOCX ticket. |
| R4 File overwrite or patient-data exposure (H1/H2/H3) | Medium | High | Native threat tests and approved data lifecycle before export/handoff. |
| R5 Install blocked or requires network (H6) | Medium | High | Fresh offline device and signed-build install gate. |
| R6 Printed form unreadable/clipped (H5/H7/M3) | Medium | High | Worst-case real-paper proof on clinic printers. |
| R7 Parallel edits and integration delay (M7) | High | Medium | One-owner path map and acyclic task graph. |

Probability is a qualitative estimate from the plan's unresolved items, not measured failure frequency.

## Suggested acceptance tests

1. **Product acceptance:** doctor creates the agreed referral and the intended recipient obtains the agreed artifact/message; observer records every step and compares it with the signed product decision.
2. **Clinical mapping:** each of 32 printed positions and representative FDI entries yields the clinician-approved tooth on screen, PDF and DOCX; reject unsupported dentition unambiguously.
3. **Catalog and validation:** clinician-supplied valid/invalid study combinations, terminology and required fields pass/fail exactly as approved.
4. **Document completeness:** maximal Cyrillic/mixed-script names and clinic values appear in full in both exports; no clipping, ellipsis or third page; unsupported glyphs produce a clear error.
5. **Document fidelity:** compare blank and populated A5/A4 prints from real printers with signed samples; inspect mark alignment, margins, grayscale, map/QR readability and QR destination.
6. **Word compatibility:** edit, save, reopen and print selected checkboxes, teeth and names in each named Word version and LibreOffice; verify two pages and no shifted fields.
7. **Preview consistency:** rapid edit followed by immediate export yields the latest values and selections; stale/failed preview is visible and cannot masquerade as current.
8. **Filesystem adversarial cases:** cancel, no permission, disk full, overwrite race, arbitrary/replayed grant and symlink/reparse target cannot corrupt an unrelated file.
9. **Privacy lifecycle:** forced crash and restart leave no app-managed patient draft; inspect temp files, permissions, settings, logs, clipboard, browser URL and recent-file behavior using test identities.
10. **Platform release:** signed fresh Win 11 x64 offline install/launch with WebView2 state and Smart App Control recorded; notarized/stapled macOS app runs on Intel and ARM under the chosen minimum OS; standard-user uninstall/reinstall succeeds.
11. **Accessibility/usability:** full keyboard and screen-reader referral flow at 150%/200% scaling; five clinicians complete representative referrals within the *agreed* time/error target.

## Final decision

**NO-GO for implementation now.** The customer must first approve the product scope and clinical notation, and the missing authoritative plan documents must be supplied or replaced with an approved baseline. Once those blockers close, a **conditional go for a short technical spike** is reasonable; production remains gated on document fidelity, native filesystem security, real-device packaging, signing and clinical acceptance. No implementation or original-plan changes were made in this review.
