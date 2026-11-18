import { useCallback, useMemo, useState } from "react";
import {
  validateReferral,
  toggleTooth,
  sortTeeth,
  type ExamId,
  type Referral,
  type ToothKey,
  type ValidationIssue,
  type VolumeId,
} from "../domain";

export interface Draft {
  doctorName: string;
  doctorPhone: string;
  patientName: string;
  patientPhone: string;
  volumes: readonly VolumeId[];
  teeth: readonly ToothKey[];
  exams: readonly ExamId[];
}

export const EMPTY_DRAFT: Draft = {
  doctorName: "",
  doctorPhone: "",
  patientName: "",
  patientPhone: "",
  volumes: [],
  teeth: [],
  exams: [],
};

export function toReferral(d: Draft, createdAt = new Date().toISOString()): unknown {
  return {
    schemaVersion: 1,
    doctor: { nameOrClinic: d.doctorName, phone: d.doctorPhone },
    patient: { fullName: d.patientName, phone: d.patientPhone },
    scanningVolumes: [...d.volumes],
    selectedTeeth: sortTeeth(d.teeth),
    examinations: [...d.exams],
    createdAt,
  };
}

const toggle = <T,>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

export interface DraftApi {
  draft: Draft;
  referral: Referral | null;
  errors: Readonly<Record<string, string>>;
  warnings: readonly ValidationIssue[];
  shown: (path: string) => string | undefined;
  touch: (path: string) => void;
  submit: () => boolean;
  set: <K extends "doctorName" | "doctorPhone" | "patientName" | "patientPhone">(k: K, v: string) => void;
  toggleVolume: (id: VolumeId) => void;
  toggleExam: (id: ExamId) => void;
  toggleTooth: (key: ToothKey) => void;
  setTeeth: (teeth: readonly ToothKey[]) => void;
  reset: () => void;
}

export function useDraft(): DraftApi {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => validateReferral(toReferral(draft)), [draft]);
  const errors = useMemo(() => {
    const map: Record<string, string> = {};
    if (!result.ok) for (const e of result.errors) map[e.path] ??= e.messageRu;
    return map;
  }, [result]);

  const patch = useCallback((p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p })), []);

  return {
    draft,
    referral: result.ok ? result.value : null,
    errors,
    warnings: result.warnings,
    shown: (path) => (submitted || touched.has(path) ? errors[path] : undefined),
    touch: (path) => setTouched((t) => new Set(t).add(path)),
    submit: () => {
      setSubmitted(true);
      return result.ok;
    },
    set: (k, v) => patch({ [k]: v }),
    toggleVolume: (id) => setDraft((d) => ({ ...d, volumes: toggle(d.volumes, id) })),
    toggleExam: (id) => setDraft((d) => ({ ...d, exams: toggle(d.exams, id) })),
    toggleTooth: (key) => setDraft((d) => ({ ...d, teeth: toggleTooth(d.teeth, key) })),
    setTeeth: (teeth) => patch({ teeth: sortTeeth(teeth) }),
    reset: () => {
      setDraft(EMPTY_DRAFT);
      setTouched(new Set());
      setSubmitted(false);
    },
  };
}
