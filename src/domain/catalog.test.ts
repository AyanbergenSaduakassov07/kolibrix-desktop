import { describe, expect, it } from 'vitest';
import { EXAM_GROUPS, EXAMS, examsForBranch, getExamById, isExamInBranch } from './catalog';

describe('catalog', () => {
  it('has 25 Naurizbay and 17 Manas exams with unique stable ids', () => {
    expect(EXAMS).toHaveLength(25);
    expect(examsForBranch('naurizbay')).toHaveLength(25);
    expect(examsForBranch('manas')).toHaveLength(17);
    expect(new Set(EXAMS.map(({ id }) => id)).size).toBe(25);
    expect(EXAMS.every(({ id }) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  });

  it('keeps the printed group order and counts per branch', () => {
    const counts = (branch: 'naurizbay' | 'manas') => EXAM_GROUPS.map(({ id }) =>
      examsForBranch(branch).filter((exam) => exam.group === id).length);
    expect(counts('naurizbay')).toEqual([9, 4, 6, 6]);
    expect(counts('manas')).toEqual([5, 4, 2, 6]);
    // the PDF geometry relies on groups being contiguous in catalog order
    const order = EXAMS.map(({ group }) => EXAM_GROUPS.findIndex(({ id }) => id === group));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('looks up items and branch membership', () => {
    expect(getExamById('opg')?.labelRu).toBe('Панорамный снимок зубов (ОПТГ)');
    expect(getExamById('missing')).toBeUndefined();
    expect(isExamInBranch('combo-opg-trg', 'naurizbay')).toBe(true);
    expect(isExamInBranch('combo-opg-trg', 'manas')).toBe(false);
  });
});
