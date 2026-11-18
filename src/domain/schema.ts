import { z } from 'zod';
import { getExamById, getVolumeById, type ExamId, type VolumeId } from './catalog';
import { normalizePhone, normalizeText, phoneDigits } from './normalize';
import { isToothKey, type ToothKey } from './tooth';

export const MAX_NAME_LEN = 100;
export const MAX_PHONE_LEN = 25;

const name = z.string().transform(normalizeText).pipe(
  z.string().max(MAX_NAME_LEN, { error: 'Имя или название слишком длинное.' }),
);
const phone = z.string().transform(normalizePhone).pipe(
  z.string().max(MAX_PHONE_LEN, { error: 'Номер телефона слишком длинный.' })
    .refine((value) => value.length === 0 ||
      (phoneDigits(value).length >= 10 && phoneDigits(value).length <= 15),
    { error: 'Телефон должен содержать от 10 до 15 цифр.' }),
);
const volumeId = z.custom<VolumeId>((value) =>
  typeof value === 'string' && getVolumeById(value) !== undefined,
{ error: 'Неизвестный объем сканирования.' });
const examId = z.custom<ExamId>((value) =>
  typeof value === 'string' && getExamById(value) !== undefined,
{ error: 'Неизвестное исследование.' });
const toothKey = z.custom<ToothKey>(isToothKey, { error: 'Неизвестная позиция зуба.' });

export const ReferralSchema = z.strictObject({
  schemaVersion: z.literal(1),
  doctor: z.strictObject({ nameOrClinic: name, phone }),
  patient: z.strictObject({
    fullName: name.pipe(z.string().min(1, { error: 'Укажите имя пациента.' })),
    phone,
  }),
  scanningVolumes: z.array(volumeId).refine((ids) => new Set(ids).size === ids.length,
    { error: 'Объемы сканирования повторяются.' }),
  selectedTeeth: z.array(toothKey).refine((keys) => new Set(keys).size === keys.length,
    { error: 'Позиции зубов повторяются.' }),
  examinations: z.array(examId).min(1, { error: 'Выберите хотя бы одно исследование.' })
    .refine((ids) => new Set(ids).size === ids.length,
      { error: 'Исследования повторяются.' }),
  createdAt: z.iso.datetime({ offset: true }),
});

export type Referral = z.infer<typeof ReferralSchema>;
export interface ValidationIssue {
  path: string;
  code: string;
  messageRu: string;
}
export type ValidationResult =
  | { ok: true; value: Referral; warnings: ValidationIssue[] }
  | { ok: false; errors: ValidationIssue[]; warnings: ValidationIssue[] };

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function warningsFor(input: unknown): ValidationIssue[] {
  const referral = asRecord(input);
  const doctor = asRecord(referral.doctor);
  const warnings: ValidationIssue[] = [];
  if (typeof doctor.nameOrClinic !== 'string' || normalizeText(doctor.nameOrClinic) === '') {
    warnings.push({ path: 'doctor.nameOrClinic', code: 'empty_doctor', messageRu: 'Не указан врач или клиника.' });
  }
  if (Array.isArray(referral.scanningVolumes) && referral.scanningVolumes.length === 0) {
    warnings.push({ path: 'scanningVolumes', code: 'no_volume', messageRu: 'Не выбран объем сканирования.' });
  }
  if (Array.isArray(referral.selectedTeeth) && referral.selectedTeeth.length === 0) {
    warnings.push({ path: 'selectedTeeth', code: 'no_teeth', messageRu: 'Не выбраны зубы.' });
  }
  return warnings;
}

const defaultMessagesRu: Record<string, string> = {
  invalid_type: 'Неверный тип или отсутствует поле.',
  invalid_value: 'Недопустимое значение.',
  invalid_format: 'Неверный формат даты.',
  too_small: 'Заполните обязательное поле.',
  too_big: 'Превышена допустимая длина.',
  unrecognized_keys: 'Неизвестное поле.',
};

export function validateReferral(input: unknown): ValidationResult {
  const warnings = warningsFor(input);
  const result = ReferralSchema.safeParse(input);
  if (result.success) return { ok: true, value: result.data, warnings };

  const errors = result.error.issues.map((issue): ValidationIssue => ({
    path: issue.path.filter((part) => typeof part === 'string').join('.'),
    code: issue.code,
    messageRu: /[А-Яа-яЁё]/.test(issue.message) ? issue.message :
      (defaultMessagesRu[issue.code] ?? 'Недопустимое значение.'),
  }));
  return { ok: false, errors, warnings };
}
