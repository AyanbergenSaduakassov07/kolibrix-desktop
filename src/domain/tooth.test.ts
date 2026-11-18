import { describe, expect, it } from 'vitest';
import { TOOTH_KEYS, isToothKey, parseToothList, sortTeeth, toggleTooth } from './tooth';

describe('tooth positions', () => {
  it('round-trips all 32 printed positions in row and half order', () => {
    const expected = [
      'Ua8', 'Ua7', 'Ua6', 'Ua5', 'Ua4', 'Ua3', 'Ua2', 'Ua1',
      'Ub1', 'Ub2', 'Ub3', 'Ub4', 'Ub5', 'Ub6', 'Ub7', 'Ub8',
      'La8', 'La7', 'La6', 'La5', 'La4', 'La3', 'La2', 'La1',
      'Lb1', 'Lb2', 'Lb3', 'Lb4', 'Lb5', 'Lb6', 'Lb7', 'Lb8',
    ];
    expect(TOOTH_KEYS).toEqual(expected);
    expect(new Set(TOOTH_KEYS).size).toBe(32);
    expect(TOOTH_KEYS.every(isToothKey)).toBe(true);
    expect(isToothKey('Ua9')).toBe(false);
    expect(isToothKey('Ue1')).toBe(false);
    expect(isToothKey(null)).toBe(false);
    expect(sortTeeth([...TOOTH_KEYS].reverse())).toEqual(expected);
    for (const half of ['Ua', 'Ub', 'La', 'Lb'] as const) {
      expect(parseToothList(half, '1-8')).toEqual({
        teeth: expected.filter((key) => key.startsWith(half)), invalid: [],
      });
    }
  });

  it('sorts and deduplicates without changing the input', () => {
    const input = ['Lb3', 'Ua1', 'Lb3', 'Ua8'] as const;
    expect(sortTeeth(input)).toEqual(['Ua8', 'Ua1', 'Lb3']);
    expect(input).toEqual(['Lb3', 'Ua1', 'Lb3', 'Ua8']);
  });

  it('toggles immutably in printed order', () => {
    const selected = ['Ub2', 'Ua8'] as const;
    expect(toggleTooth(selected, 'Ua1')).toEqual(['Ua8', 'Ua1', 'Ub2']);
    expect(toggleTooth(selected, 'Ub2')).toEqual(['Ua8']);
    expect(selected).toEqual(['Ub2', 'Ua8']);
  });

  it('parses separators, ranges and repeated numbers', () => {
    expect(parseToothList('Ua', '2-5, 8;2')).toEqual({
      teeth: ['Ua8', 'Ua5', 'Ua4', 'Ua3', 'Ua2'], invalid: [],
    });
    expect(parseToothList('Lb', '1 3;5-6')).toEqual({
      teeth: ['Lb1', 'Lb3', 'Lb5', 'Lb6'], invalid: [],
    });
    expect(parseToothList('Ub', '  ')).toEqual({ teeth: [], invalid: [] });
  });

  it('reports bad tokens and never interprets other notation', () => {
    expect(parseToothList('La', '1, 9; 5-2; 1-9; Ua6; x; 1-2-3')).toEqual({
      teeth: ['La1'], invalid: ['9', '5-2', '1-9', 'Ua6', 'x', '1-2-3'],
    });
  });
});
