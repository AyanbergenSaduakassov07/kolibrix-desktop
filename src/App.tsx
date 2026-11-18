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

export function App() {
  const api = useDraft();
  const [status, setStatus] = useState("");
  const [wa, setWa] = useState(false);

  // Engines (K-022/K-050) and Rust commands (K-040+) are not wired yet; actions validate and report honestly.
  const guarded = (what: string) => () => {
    if (!api.submit()) return setStatus("Заполните обязательные поля: ФИО пациента и хотя бы одно исследование.");
    setStatus(`${what}: экспорт ещё не подключён в этой сборке.`);
  };

  return (
    <div className="flex h-dvh flex-col">
      <Header onNew={api.reset} canReset={api.referral !== null || api.draft.patientName !== ""} />
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
        <main className="min-h-0 overflow-auto p-6"><div className="mx-auto max-w-[1000px] space-y-4">
          <DoctorPatient api={api} />
          <Volumes api={api} />
          <ToothChart api={api} />
          <Exams api={api} />
        </div></main>
        <Preview draft={api.draft} />
      </div>
      <ActionBar status={status} onPdf={guarded("PDF")} onWord={guarded("Word")} onPrint={guarded("Печать")} onWhatsApp={() => setWa(true)} />
      <WhatsAppDialog open={wa} onOpenChange={setWa} phone={api.draft.patientPhone} onConfirm={() => { setWa(false); setStatus("Открытие WhatsApp ещё не подключено в этой сборке."); }} />
    </div>
  );
}
