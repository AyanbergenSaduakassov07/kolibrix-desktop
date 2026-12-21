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

describe('phoneDigits trunk prefix', () => {
  it('maps 11-digit 8xxxxxxxxxx to 7xxxxxxxxxx', () => {
    expect(phoneDigits('8 (771) 000-00-00')).toBe('77710000000');
    expect(phoneDigits('+7 771 000 00 00')).toBe('77710000000');
    expect(phoneDigits('771 000 00 00')).toBe('77710000000');
    expect(phoneDigits('961 123 4567')).toBe('9611234567'); // not rewritten to a Russian number
  });
});

describe('phoneDigits edge cases', () => {
  it('returns empty string for text without digits', () => {
    expect(phoneDigits('нет номера')).toBe('');
  });
  it('leaves non-11-digit numbers unchanged', () => {
    expect(phoneDigits('8 700 123')).toBe('8700123');
  });
});
