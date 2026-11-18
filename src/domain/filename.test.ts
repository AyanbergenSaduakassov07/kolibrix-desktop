import { expect, it } from 'vitest';
import { defaultFileName } from './filename';

it('uses local date and time in a non-identifying filename for both formats', () => {
  const date = new Date(2026, 0, 2, 3, 4);
  expect(defaultFileName('pdf', date)).toBe('Направление_2026-01-02_0304.pdf');
  expect(defaultFileName('docx', date)).toBe('Направление_2026-01-02_0304.docx');
});
