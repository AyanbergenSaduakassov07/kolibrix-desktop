import { describe, expect, it } from 'vitest';
import { examsForBranch } from '../../domain/catalog';
import { ENTRY_BOXES, EXAM_BOXES, PAGE, TOOTH_CENTERS } from './geometry';

describe('reference form geometry', () => {
  it('has one printed checkbox per exam in each branch column', () => {
    expect(EXAM_BOXES.naurizbay).toHaveLength(25);
    expect(EXAM_BOXES.manas).toHaveLength(17);
    for (const branch of ['naurizbay', 'manas'] as const) {
      expect(EXAM_BOXES[branch]).toHaveLength(examsForBranch(branch).length);
      for (const { x, y } of EXAM_BOXES[branch]) {
        expect(x).toBeGreaterThan(20);
        expect(x).toBeLessThan(PAGE.width / 2 + 40);
        expect(y).toBeGreaterThan(10);
        expect(y).toBeLessThan(PAGE.height - 200);
      }
      expect(new Set(EXAM_BOXES[branch].map(({ x, y }) => `${x},${y}`)).size)
        .toBe(EXAM_BOXES[branch].length);
    }
  });

  it('preserves both printed 8–1 | 1–8 tooth rows', () => {
    expect(TOOTH_CENTERS).toHaveLength(32);
    for (const row of [0, 1]) {
      const cells = TOOTH_CENTERS.slice(row * 16, row * 16 + 16);
      expect(cells.map(({ digit }) => digit)).toEqual([8, 7, 6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 6, 7, 8]);
      expect(cells.every(({ y }) => y === cells[0]!.y)).toBe(true);
      expect(cells.map(({ x }) => x)).toEqual([...cells.map(({ x }) => x)].sort((a, b) => a - b));
    }
  });

  it('lets two-line names and one-line phones fit above their printed rules', () => {
    for (const box of [ENTRY_BOXES.doctorName, ENTRY_BOXES.patientName]) {
      expect(box.y - (box.maxLines - 1) * box.pitch).toBeGreaterThan(430);
    }
    expect(ENTRY_BOXES.doctorPhone.y).toBeGreaterThan(ENTRY_BOXES.doctorName.y - 60);
  });
});
