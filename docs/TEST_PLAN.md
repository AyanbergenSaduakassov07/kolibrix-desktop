# Test plan
Synthetic patients only. A cell is "verified" only after it is run and recorded in `docs/test-results.md`.

## Automated (CI, Windows + macOS)
| Area | Checks |
|---|---|
| Domain | catalog count 29 (4+25) and wording snapshot equals `PRD.md` §Catalog; schema key-set forbids price/discount/comment; normalizer fuzz (NFC, control chars, 120-char names); tooth round-trip for all 32 keys; filename sanitizer |
| PDF | exactly 2 pages A5; **semantic**: each selected id ↔ mark coordinates; every label text present; extracted patient/doctor text equals normalized input (no truncation); **mutation test**: swapping two marks fails the suite; golden PNG on pinned renderer/fonts |
| DOCX | XML structure; checkbox states; tooth marks; extracted text equals input; `soffice` → PDF page count = 2; worst-case populated fixture |
| UI | RTL component tests; axe; E2E (Playwright vs Vite build, IPC stubbed): happy path, rapid edit→immediate export (D-015), preview error blocks export, reset clears patient data, remember-doctor on/off |
| Native (Rust) | export command: arbitrary path rejected, cancel, extension fixed, symlink target rejected, read-only dir, disk-full, existing file, concurrent write; temp print file permissions and cleanup |
| Quality | `tsc --noEmit`, ESLint, `cargo clippy`, production build, `npm audit`, `cargo audit`, license report |
| Privacy | process-attributed network capture empty during launch/edit/preview/export/print (D-018); WhatsApp action tested separately and URL has digits only; localStorage key allow-list; no form values in logs |
| Security | effective release CSP inspected; disallowed script/origin/IPC probe blocked (D-017) |

## Manual on real hardware
| Scenario | Win 11 x64 | macOS Apple Silicon | macOS Intel |
|---|---|---|---|
| Fresh install offline, launch, uninstall, reinstall | ☐ | ☐ | ☐ |
| Standard (non-admin) user | ☐ | ☐ | ☐ |
| Smart App Control on/off (unsigned vs signed) / Gatekeeper | ☐ | ☐ | ☐ |
| Display scaling 100/125/150 % at 1366×768 | ☐ | n/a | n/a |
| Happy path, multi-teeth, all exam groups, Cyrillic, worst-case long inputs | ☐ | ☐ | ☐ |
| Save cancel / existing file / read-only folder | ☐ | ☐ | ☐ |
| PDF in Acrobat + browser; DOCX in the customer's Word versions + LibreOffice | ☐ | ☐ | ☐ |
| Print A5 and A4 (viewer fit) on the clinic printers: ruler sample, margins, legibility, greyscale | ☐ | ☐ | — |
| WhatsApp: confirm dialog → chat opens with patient number; file attached manually | ☐ | ☐ | ☐ |
| Crash/kill: temp-file leftovers and cleanup next launch | ☐ | ☐ | ☐ |
| Usability: ≥5 doctors, 3 realistic referrals, record time/errors | ☐ (K-082) | | |

## Document quality gate (every release candidate)
Every required field present · every exam id maps to its label · tooth marks unambiguous · PDF and DOCX generated from the same snapshot · Cyrillic OK · long-input worst case fits or blocks · files open without corruption · printed sample compared with `1.pdf` by a human.
