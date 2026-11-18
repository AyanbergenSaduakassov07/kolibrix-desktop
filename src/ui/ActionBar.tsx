import { ChatIcon, DownloadIcon, FileIcon, PrintIcon } from "./Icons";

const secondary = "inline-flex h-10 items-center gap-2 rounded-control border border-line bg-paper px-4 text-[14px] font-semibold text-navy transition-colors hover:border-navy/40 hover:bg-accent-soft";

export function ActionBar({ onPdf, onWord, onPrint, onWhatsApp, status }: {
  onPdf: () => void; onWord: () => void; onPrint: () => void; onWhatsApp: () => void; status: string;
}) {
  return (
    <footer className="flex h-16 shrink-0 items-center gap-3 border-t border-line bg-paper px-6">
      <p role="status" aria-live="polite" className="mr-auto text-[13px] text-muted">{status}</p>
      <button type="button" onClick={onWhatsApp} className={secondary}><ChatIcon />WhatsApp</button>
      <button type="button" onClick={onPrint} className={secondary}><PrintIcon />Печать</button>
      <button type="button" onClick={onWord} className={secondary}><FileIcon />Word</button>
      <button type="button" onClick={onPdf} className="inline-flex h-10 items-center gap-2 rounded-control bg-accent px-5 text-[14px] font-semibold text-white transition-colors hover:bg-navy"><DownloadIcon />Сохранить PDF</button>
    </footer>
  );
}
