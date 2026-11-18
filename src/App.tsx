import { useState } from "react";
import { useDraft } from "./ui/draft";
import { Header } from "./ui/Header";
import { DoctorPatient } from "./ui/DoctorPatient";
import { Volumes } from "./ui/Volumes";
import { ToothChart } from "./ui/ToothChart";
import { Exams } from "./ui/Exams";
import { Preview } from "./ui/Preview";
import { ActionBar } from "./ui/ActionBar";
import { WhatsAppDialog } from "./ui/WhatsAppDialog";
import type { Referral } from "./domain";
import { printDocument, saveDocument, shareWhatsApp } from "./ui/native";

// Tauri rejects invoke() with the plain Err(String), not an Error.
const errText = (e: unknown, fallback: string) => (typeof e === "string" ? e : e instanceof Error ? e.message : fallback);

export function App() {
  const api = useDraft();
  const [status, setStatus] = useState("");
  const [wa, setWa] = useState(false);
  const [resets, setResets] = useState(0);

  const run = (what: string, job: (r: Referral) => Promise<string>) => async () => {
    if (!api.submit() || !api.referral) return setStatus("Заполните обязательные поля: ФИО пациента и хотя бы одно исследование.");
    setStatus(`${what}…`);
    try { setStatus(await job(api.referral)); }
    catch (e) { setStatus(errText(e, `${what}: не удалось выполнить.`)); }
  };
  const save = (kind: "pdf" | "docx") => (r: Referral) =>
    saveDocument(kind, r).then((p) => (p ? `Сохранено: ${p}` : "Сохранение отменено."));

  return (
    <div className="flex h-dvh flex-col">
      <Header onNew={() => { api.reset(); setResets((n) => n + 1); }} canReset={api.referral !== null || api.draft.patientName !== ""} />
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
        <main className="min-h-0 overflow-auto p-6"><div className="mx-auto max-w-[1000px] space-y-4">
          <DoctorPatient api={api} />
          <Volumes api={api} />
          <ToothChart key={resets} api={api} />
          <Exams api={api} />
        </div></main>
        <Preview referral={api.referral} />
      </div>
      <ActionBar status={status} onPdf={run("Сохранение PDF", save("pdf"))} onWord={run("Сохранение Word", save("docx"))} onPrint={run("Открытие для печати", (r) => printDocument(r).then(() => "PDF открыт в программе просмотра. Печать запускайте там."))} onWhatsApp={() => setWa(true)} />
      <WhatsAppDialog open={wa} onOpenChange={setWa} phone={api.draft.patientPhone} onConfirm={(digits) => { setWa(false); void run("Открытие WhatsApp", (r) => shareWhatsApp(digits, r).then((pasted) => (pasted ? "Файл вставлен в чат WhatsApp. Проверьте и нажмите «Отправить»." : "Чат открыт, файл скопирован. Нажмите Ctrl+V (⌘V на Mac) в чате, затем «Отправить». На Mac включите KolibriX в Настройки → Конфиденциальность и безопасность → Универсальный доступ — тогда файл будет вставляться сам.")))(); }} />
    </div>
  );
}
