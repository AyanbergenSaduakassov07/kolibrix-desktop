import type { DraftApi } from "./draft";
import { Section, TextField } from "./fields";

export function DoctorPatient({ api }: { api: DraftApi }) {
  const { draft, set, touch, shown } = api;
  return (
    <Section n={1} title="Врач и пациент">
      <div className="grid grid-cols-2 gap-x-8">
        <div>
          <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-muted">Данные врача/клиники</h3>
          <TextField label="Врач/клиника" value={draft.doctorName} onChange={(v) => set("doctorName", v)} onBlur={() => touch("doctor.nameOrClinic")} error={shown("doctor.nameOrClinic")} autoComplete="organization" />
          <TextField label="Телефон врача / клиники" type="tel" inputMode="tel" autoComplete="tel" value={draft.doctorPhone} onChange={(v) => set("doctorPhone", v)} onBlur={() => touch("doctor.phone")} error={shown("doctor.phone")} />
        </div>
        <div>
          <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-muted">Данные пациента</h3>
          <TextField label="ФИО пациента" required value={draft.patientName} onChange={(v) => set("patientName", v)} onBlur={() => touch("patient.fullName")} error={shown("patient.fullName")} />
          <TextField label="Телефон пациента" type="tel" inputMode="tel" value={draft.patientPhone} onChange={(v) => set("patientPhone", v)} onBlur={() => touch("patient.phone")} error={shown("patient.phone")} />
        </div>
      </div>
    </Section>
  );
}
