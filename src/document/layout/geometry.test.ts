import { describe, expect, it } from 'vitest';
import { ENTRY_BOXES, EXAM_BOXES, PAGE, TOOTH_CENTERS, VOLUME_BOXES } from './geometry';

describe('reference form geometry', () => {
  it('places all 29 paper checkboxes inside the printed boxes', () => {
    expect(VOLUME_BOXES).toHaveLength(4);
    expect(EXAM_BOXES).toHaveLength(25);
    for (const { x, y } of [...VOLUME_BOXES, ...EXAM_BOXES]) {
      expect(x).toBeGreaterThan(25);
      expect(x).toBeLessThan(370);
      expect(y).toBeGreaterThan(20);
      expect(y).toBeLessThan(PAGE.height - 125);
    }
    expect(new Set([...VOLUME_BOXES, ...EXAM_BOXES].map(({ x, y }) => `${x},${y}`)).size)
      .toBe(29);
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

  it('keeps page-two values below the labels and above the printed lines', () => {
    expect(ENTRY_BOXES.doctorName.y).toBe(438);
    expect(ENTRY_BOXES.patientName.y).toBe(438);
    expect(ENTRY_BOXES.doctorPhone.y).toBe(349);
    expect(ENTRY_BOXES.patientPhone.y).toBe(349);
  });
});
