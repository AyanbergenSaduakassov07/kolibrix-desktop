import { expect, it } from 'vitest';
import { EXAMS, TOOTH_KEYS, defaultFileName, validateReferral } from './index';

it('exposes the contract through its public entry point', () => {
  expect(EXAMS).toHaveLength(25);
  expect(TOOTH_KEYS).toHaveLength(32);
  expect(typeof validateReferral).toBe('function');
  expect(defaultFileName('pdf', new Date(2026, 0, 2, 3, 4))).toContain('.pdf');
});
