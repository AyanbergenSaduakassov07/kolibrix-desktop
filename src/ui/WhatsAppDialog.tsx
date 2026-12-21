import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { phoneDigits } from "../domain";

export function WhatsAppDialog({ open, onOpenChange, phone, onConfirm }: {
  open: boolean; onOpenChange: (o: boolean) => void; phone: string; onConfirm: (digits: string, send: boolean) => void;
}) {
  const [send, setSend] = useState(true);
  const all = phoneDigits(phone);
  const digits = all.length >= 10 && all.length <= 15 ? all : "";
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-ink/50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-card bg-paper p-6 shadow-[0_16px_48px_rgba(7,18,71,0.25)]">
          <Dialog.Title className="text-[17px] font-semibold text-navy">Открыть чат WhatsApp</Dialog.Title>
          <Dialog.Description className="mt-2 text-[14px] leading-snug text-ink">
            {digits ? (
              <>Будет открыт чат с номером <b className="tabular-nums">+{digits}</b>. {send ? "PDF-направление будет вставлено в чат и отправлено автоматически." : "PDF-направление будет вставлено в чат, останется нажать «Отправить»."}</>
            ) : (
              <>Укажите телефон пациента в разделе 1 (10–15 цифр, например 8 701 444 55 66) — без номера чат открыть нельзя.</>
            )}
          </Dialog.Description>
          <label className="mt-4 flex items-center gap-2 text-[14px] text-ink">
            <input type="checkbox" checked={send} onChange={(e) => setSend(e.target.checked)} />
            Отправлять автоматически
          </label>
          {send && <p className="mt-1 text-[12px] text-muted">Файл уйдёт сразу. Проверьте, что номер есть в WhatsApp: иначе направление может попасть в предыдущий чат.</p>}
          <div className="mt-6 flex justify-end gap-3">
            <Dialog.Close className="h-10 rounded-control border border-line px-4 text-[14px] font-semibold text-navy hover:bg-accent-soft">Отмена</Dialog.Close>
            <button type="button" disabled={!digits} onClick={() => onConfirm(digits, send)} className="h-10 rounded-control bg-accent px-5 text-[14px] font-semibold text-white hover:bg-navy disabled:opacity-40">Открыть чат</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
