import { describe, expect, it } from 'vitest';
import { normalizePhone, normalizeText, phoneDigits } from './normalize';

describe('normalization', () => {
  it('normalizes Unicode, removes controls and invisible marks, and collapses spaces', () => {
    expect(normalizeText('  И\u0306\u200B\t\u0000  Тест\nПациент\uFEFF  '))
      .toBe('Й Тест Пациент');
    expect(normalizeText('А\u2063Б\u200CВ')).toBe('АБВ');
  });

  it('does not truncate long text', () => {
    expect(normalizeText('А'.repeat(101))).toHaveLength(101);
  });

  it('keeps phone display formatting while removing outer whitespace', () => {
    expect(normalizePhone('  +7 (700) 123-45-67  ')).toBe('+7 (700) 123-45-67');
    expect(phoneDigits('  +7 (700) 123-45-67  ')).toBe('77001234567');
  });
});
