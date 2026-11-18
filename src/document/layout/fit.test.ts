import { describe, expect, it } from 'vitest';
import { fitText } from './fit';

const measure = (text: string, size: number) => Array.from(text).length * size * 0.55;

describe('field fitting', () => {
  it('keeps every character of a long Cyrillic name within two lines', () => {
    const value = 'Александра Николаевна Тестовая';
    const fit = fitText(value, 100, 2, measure);
    expect(fit).not.toBeNull();
    expect(fit?.lines.join('')).toBe(value);
    expect(fit?.lines).toHaveLength(2);
    expect(fit?.lines.every((line) => measure(line, fit.size) <= 100)).toBe(true);
  });

  it('does not split Unicode surrogate pairs or silently truncate', () => {
    const value = 'Пациент №42 — тест 🦷';
    const fit = fitText(value, 60, 2, measure);
    expect(fit?.lines.join('')).toBe(value);
    expect(fit?.lines.every((l) => !/[\uD800-\uDBFF]$/.test(l))).toBe(true);
  });

  it('reports overflow when a field cannot fit at nine points', () => {
    expect(fitText('Ж'.repeat(100), 80, 2, measure)).toBeNull();
  });
});
