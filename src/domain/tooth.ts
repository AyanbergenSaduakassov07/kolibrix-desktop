export type ToothKey = `${'U' | 'L'}${'a' | 'b'}${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;
export type ToothHalf = 'Ua' | 'Ub' | 'La' | 'Lb';

export const TOOTH_KEYS = [
  'Ua8', 'Ua7', 'Ua6', 'Ua5', 'Ua4', 'Ua3', 'Ua2', 'Ua1',
  'Ub1', 'Ub2', 'Ub3', 'Ub4', 'Ub5', 'Ub6', 'Ub7', 'Ub8',
  'La8', 'La7', 'La6', 'La5', 'La4', 'La3', 'La2', 'La1',
  'Lb1', 'Lb2', 'Lb3', 'Lb4', 'Lb5', 'Lb6', 'Lb7', 'Lb8',
] as const satisfies readonly ToothKey[];

const toothKeySet: ReadonlySet<string> = new Set(TOOTH_KEYS);

export function isToothKey(value: unknown): value is ToothKey {
  return typeof value === 'string' && toothKeySet.has(value);
}

export function sortTeeth(teeth: readonly ToothKey[]): ToothKey[] {
  return [...new Set(teeth)].sort((left, right) =>
    TOOTH_KEYS.indexOf(left) - TOOTH_KEYS.indexOf(right));
}

export function toggleTooth(teeth: readonly ToothKey[], tooth: ToothKey): ToothKey[] {
  return sortTeeth(teeth.includes(tooth) ? teeth.filter((key) => key !== tooth) : [...teeth, tooth]);
}

export function parseToothList(half: ToothHalf, text: string): { teeth: ToothKey[]; invalid: string[] } {
  const teeth: ToothKey[] = [];
  const invalid: string[] = [];
  const tokens = text.trim().replace(/\s*-\s*/g, '-').split(/[,;\s]+/).filter(Boolean);

  for (const token of tokens) {
    if (/^[1-8]$/.test(token)) {
      teeth.push(`${half}${token}` as ToothKey);
      continue;
    }
    const range = /^([1-8])-([1-8])$/.exec(token);
    if (range && Number(range[1]) <= Number(range[2])) {
      for (let number = Number(range[1]); number <= Number(range[2]); number += 1) {
        teeth.push(`${half}${number}` as ToothKey);
      }
    } else {
      invalid.push(token);
    }
  }

  return { teeth: sortTeeth(teeth), invalid };
}
