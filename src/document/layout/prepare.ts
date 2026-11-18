import { validateReferral, type Referral } from '../../domain/schema';
import { ENTRY_BOXES } from './geometry';
import { fitText, type MeasureText, type TextFit } from './fit';

export type ExportErrorCode = 'invalid_input' | 'overflow' | 'unsupported_character' | 'missing_asset' | 'render_failed';

export class DocumentExportError extends Error {
  constructor(
    readonly code: ExportErrorCode,
    message: string,
    readonly fields: readonly string[] = [],
  ) {
    super(message);
    this.name = 'DocumentExportError';
  }
}

export interface FitReport {
  readonly fields: readonly { path: string; size: number; lines: number }[];
  readonly overflow: readonly string[];
}

export interface PreparedReferral {
  readonly referral: Referral;
  readonly doctorName: TextFit;
  readonly patientName: TextFit;
  readonly doctorPhone: TextFit;
  readonly patientPhone: TextFit;
  readonly fit: FitReport;
}

export function assertReferral(input: unknown): Referral {
  const validation = validateReferral(input);
  if (!validation.ok) {
    throw new DocumentExportError(
      'invalid_input', 'Проверьте обязательные поля направления.',
      validation.errors.map(({ path }) => path),
    );
  }
  return validation.value;
}

export function prepareReferral(
  referral: Referral, measure: MeasureText, supports: (codePoint: number) => boolean,
): PreparedReferral {
  const items = [
    ['doctorName', 'doctor.nameOrClinic', referral.doctor.nameOrClinic, ENTRY_BOXES.doctorName],
    ['patientName', 'patient.fullName', referral.patient.fullName, ENTRY_BOXES.patientName],
    ['doctorPhone', 'doctor.phone', referral.doctor.phone, ENTRY_BOXES.doctorPhone],
    ['patientPhone', 'patient.phone', referral.patient.phone, ENTRY_BOXES.patientPhone],
  ] as const;
  const unsupported = items.filter(([, , value]) => Array.from(value).some((character) =>
    !supports(character.codePointAt(0)!))).map(([, path]) => path);
  if (unsupported.length) {
    throw new DocumentExportError(
      'unsupported_character', 'В документе есть символы, которых нет в шрифте.', unsupported,
    );
  }
  const fits = items.map(([key, path, value, box]) => ({
    key, path, fit: fitText(value, box.width, box.maxLines, measure),
  }));
  const overflow = fits.filter(({ fit }) => fit === null).map(({ path }) => path);
  if (overflow.length) {
    throw new DocumentExportError('overflow', 'Текст не помещается в направление.', overflow);
  }
  const doctorName = fits[0]!.fit!;
  const patientName = fits[1]!.fit!;
  const doctorPhone = fits[2]!.fit!;
  const patientPhone = fits[3]!.fit!;
  return {
    referral, doctorName, patientName, doctorPhone, patientPhone,
    fit: { fields: fits.map(({ path, fit }) => ({
      path, size: fit!.size, lines: fit!.lines.length,
    })), overflow: [] },
  };
}
