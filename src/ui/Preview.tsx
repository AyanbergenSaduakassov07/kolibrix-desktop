import { EXAMS, VOLUMES } from "../domain";
import type { Draft } from "./draft";
import logo from "../assets/kolibrix-logo.svg";

// Placeholder preview until the PDF engine (K-022) lands: mirrors the A5 page proportions.
export function Preview({ draft }: { draft: Draft }) {
  const exams = EXAMS.filter((e) => draft.exams.includes(e.id));
  const vols = VOLUMES.filter((v) => draft.volumes.includes(v.id));
  return (
    <aside aria-label="Предпросмотр" className="flex min-h-0 flex-col border-l border-line bg-canvas">
      <div className="flex h-12 shrink-0 items-center px-5 text-[13px] font-semibold text-navy">
        Предпросмотр
        <span className="ml-auto text-[12px] font-medium text-muted">A5 · 2 стр.</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-5 pb-5">
        <div className="mx-auto aspect-[419/595] w-full max-w-[420px] rounded-[4px] border border-line bg-paper p-6 shadow-[0_1px_2px_rgba(7,18,71,0.08),0_8px_24px_rgba(7,18,71,0.06)]">
          <img src={logo} alt="" className="h-6 w-auto" />
          <dl className="mt-4 space-y-2 text-[11px] leading-snug text-ink">
            <Row k="Врач/клиника" v={draft.doctorName} />
            <Row k="Пациент" v={draft.patientName} />
            <Row k="Объём" v={vols.map((v) => v.labelRu).join(", ")} />
            <Row k="Зубы" v={draft.teeth.length ? String(draft.teeth.length) : ""} />
          </dl>
          <ul className="mt-3 space-y-0.5 text-[11px] text-ink">
            {exams.map((e) => <li key={e.id} className="flex gap-1.5"><span className="text-accent">■</span>{e.labelRu}</li>)}
          </ul>
        </div>
      </div>
    </aside>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2 border-b border-line pb-1">
      <dt className="w-24 shrink-0 text-muted">{k}</dt>
      <dd className="min-h-[14px] font-medium">{v || "—"}</dd>
    </div>
  );
}
