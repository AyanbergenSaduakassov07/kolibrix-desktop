import { useEffect, useRef, useState } from "react";
import type { Referral } from "../domain";
import { renderPreview } from "./pdfPreview";

const DEBOUNCE_MS = 250;

/** Live preview: the same PDF bytes Export writes, rendered for the current valid form. */
export function Preview({ referral }: { referral: Referral | null }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (!referral) { el.replaceChildren(); setState("idle"); return; }
    let stale = false;
    setState("busy");
    const t = setTimeout(() => {
      renderPreview(referral, 420)
        .then((pages) => {
          if (stale) return;
          el.replaceChildren(...pages.map((c) => { c.className = "block rounded-[4px] border border-line bg-paper shadow-[0_1px_2px_rgba(7,18,71,0.08),0_8px_24px_rgba(7,18,71,0.06)]"; return c; }));
          setState("idle");
        })
        .catch(() => { if (!stale) setState("error"); });
    }, DEBOUNCE_MS);
    return () => { stale = true; clearTimeout(t); };
  }, [referral]);

  return (
    <aside aria-label="Предпросмотр" className="flex min-h-0 flex-col border-l border-line bg-canvas">
      <div className="flex h-12 shrink-0 items-center px-5 text-[13px] font-semibold text-navy">
        Предпросмотр
        <span className="ml-auto text-[12px] font-medium text-muted">A5 · 2 стр.</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-5 pb-5">
        <div ref={host} className="mx-auto max-w-[420px] space-y-4" />
        {!referral && <p className="mx-auto max-w-[420px] rounded-control border border-dashed border-line p-4 text-[13px] text-muted">Укажите ФИО пациента и хотя бы одно исследование — здесь появится документ в том виде, в каком он будет сохранён.</p>}
        {state === "error" && <p role="alert" className="mx-auto max-w-[420px] text-[13px] text-danger">Не удалось построить предпросмотр. Проверьте длину текста в полях.</p>}
      </div>
    </aside>
  );
}
