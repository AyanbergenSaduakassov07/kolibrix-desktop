import { describe, expect, it } from 'vitest';
import { MAX_NAME_LEN, MAX_PHONE_LEN, ReferralSchema, validateReferral } from './schema';

const validReferral = () => ({
  schemaVersion: 2,
  branch: 'naurizbay',
  doctor: { nameOrClinic: 'Клиника Тест', phone: '+7 (700) 123-45-67' },
  patient: { fullName: 'Тест Пациент', phone: '' },
  selectedTeeth: ['Ua8'],
  examinations: ['opg'],
  createdAt: '2026-01-02T03:04:05.000Z',
});

const errorPaths = (input: unknown) => {
  const result = validateReferral(input);
  expect(result.ok).toBe(false);
  return result.ok ? [] : result.errors.map(({ path }) => path);
};

describe('referral validation', () => {
  it('accepts the exact contract and returns normalized names', () => {
    const input = validReferral();
    input.patient.fullName = '  И\u0306\u200B Тест  ';
    const result = validateReferral(input);
    expect(result).toMatchObject({ ok: true, warnings: [] });
    if (result.ok) expect(result.value.patient.fullName).toBe('Й Тест');
    expect(ReferralSchema.safeParse(validReferral()).success).toBe(true);
  });

  it('requires a nonblank patient name and at least one examination', () => {
    expect(errorPaths({ ...validReferral(), patient: { fullName: '  ', phone: '' } }))
      .toContain('patient.fullName');
    expect(errorPaths({ ...validReferral(), examinations: [] })).toContain('examinations');
  });

  it('enforces provisional name and display phone lengths', () => {
    expect(errorPaths({ ...validReferral(), patient: { fullName: 'А'.repeat(MAX_NAME_LEN + 1), phone: '' } }))
      .toContain('patient.fullName');
    expect(errorPaths({ ...validReferral(), doctor: { nameOrClinic: 'А'.repeat(MAX_NAME_LEN + 1), phone: '' } }))
      .toContain('doctor.nameOrClinic');
    expect(errorPaths({ ...validReferral(), patient: { fullName: 'Тест', phone: '1'.repeat(MAX_PHONE_LEN + 1) } }))
      .toContain('patient.phone');
  });

  it('allows empty phones but requires 10-15 digits when present', () => {
    expect(validateReferral({ ...validReferral(), doctor: { nameOrClinic: '', phone: '' } }).ok).toBe(true);
    for (const phone of ['123456789', '1'.repeat(16)]) {
      expect(errorPaths({ ...validReferral(), doctor: { nameOrClinic: '', phone } }))
        .toContain('doctor.phone');
    }
    expect(validateReferral({ ...validReferral(), patient: { fullName: 'Тест', phone: '(123) 456-7890' } }).ok)
      .toBe(true);
  });

  it('rejects unknown ids and duplicate selections', () => {
    for (const [field, values] of [
      ['branch', 'bad'], ['selectedTeeth', ['Ua9']], ['examinations', ['bad']],
      ['selectedTeeth', ['Ua8', 'Ua8']], ['examinations', ['opg', 'opg']],
    ] as const) {
      expect(errorPaths({ ...validReferral(), [field]: values })
        .some((path) => path === field || path.startsWith(`${field}.`))).toBe(true);
    }
  });

  it('rejects an exam that the chosen branch does not offer', () => {
    expect(errorPaths({ ...validReferral(), branch: 'manas', examinations: ['combo-opg-trg'] }))
      .toContain('examinations');
    expect(validateReferral({ ...validReferral(), branch: 'manas' }).ok).toBe(true);
  });

  it('rejects unknown keys at every object level', () => {
    expect(errorPaths({ ...validReferral(), price: 1 })).toContain('');
    expect(errorPaths({ ...validReferral(), doctor: { ...validReferral().doctor, comment: 'x' } }))
      .toContain('doctor');
    expect(errorPaths({ ...validReferral(), patient: { ...validReferral().patient, discount: 1 } }))
      .toContain('patient');
  });

  it('rejects an invalid version and timestamp', () => {
    expect(errorPaths({ ...validReferral(), schemaVersion: 1 })).toContain('schemaVersion');
    expect(errorPaths({ ...validReferral(), createdAt: 'not-a-date' })).toContain('createdAt');
  });

  it('returns Russian error messages and all applicable warnings', () => {
    const result = validateReferral({
      ...validReferral(),
      doctor: { nameOrClinic: ' ', phone: '' },
      selectedTeeth: [], examinations: [],
    });
    expect(result.ok).toBe(false);
    expect(result.warnings.map(({ code }) => code)).toEqual(['empty_doctor', 'no_teeth']);
    if (!result.ok) expect(result.errors.every(({ path, code, messageRu }) =>
      typeof path === 'string' && code.length > 0 && /[А-Яа-яЁё]/.test(messageRu))).toBe(true);
  });

  it('keeps the specific Russian message for required fields', () => {
    const result = validateReferral({
      ...validReferral(), patient: { fullName: ' ', phone: '' }, examinations: [],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({
        path: 'patient.fullName', code: 'too_small', messageRu: 'Укажите имя пациента.',
      });
      expect(result.errors).toContainEqual({
        path: 'examinations', code: 'too_small', messageRu: 'Выберите хотя бы одно исследование.',
      });
    }
  });
});
