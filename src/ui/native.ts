import { invoke } from "@tauri-apps/api/core";
import { defaultFileName, type Referral } from "../domain";

const inTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
const NOT_DESKTOP = "Эта функция доступна только в установленном приложении.";

const enc = (s: string) => encodeURIComponent(s);

/** Render and hand bytes to Rust, which owns the dialog and the atomic write. Resolves to the saved path or null if cancelled. */
export async function saveDocument(kind: "pdf" | "docx", referral: Referral): Promise<string | null> {
  if (!inTauri()) throw new Error(NOT_DESKTOP);
  const bytes = await render(kind, referral);
  return invoke<string | null>("export_document", bytes, {
    headers: { "x-kind": kind, "x-name": enc(defaultFileName(kind, new Date())) },
  });
}

export async function printDocument(referral: Referral): Promise<void> {
  if (!inTauri()) throw new Error(NOT_DESKTOP);
  await invoke("open_for_print", await render("pdf", referral));
}

export type ShareOutcome = "sent" | "pasted" | "manual";

/** Rust copies the PDF to the clipboard, opens the chat, pastes and, with `send`, presses Enter. */
export async function shareWhatsApp(phone: string, referral: Referral, send: boolean): Promise<ShareOutcome> {
  if (!inTauri()) throw new Error(NOT_DESKTOP);
  const bytes = await render("pdf", referral);
  return invoke<ShareOutcome>("share_whatsapp", bytes, {
    headers: { "x-phone": enc(phone), "x-name": enc(defaultFileName("pdf", new Date())), "x-send": send ? "1" : "0" },
  });
}

async function render(kind: "pdf" | "docx", referral: Referral): Promise<Uint8Array> {
  if (kind === "pdf") return (await (await import("../document/pdf")).renderReferralPdf(referral)).bytes;
  return (await (await import("../document/docx")).renderReferralDocx(referral)).bytes;
}
