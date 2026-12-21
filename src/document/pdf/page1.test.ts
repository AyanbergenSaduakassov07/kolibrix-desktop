import { describe, expect, it } from 'vitest';
import type { PDFPage, PDFFont } from 'pdf-lib';
import { examsForBranch } from '../../domain/catalog';
import { TOOTH_KEYS } from '../../domain/tooth';
import { EXAM_BOXES, TOOTH_CENTERS } from '../layout/geometry';
import { drawSelections } from './page1';
import { denseReferral, typicalReferral } from '../../../tests/fixtures';

interface RecordedMark { x: number; y: number }

function recordMarks(referral = typicalReferral()): { boxes: RecordedMark[]; teeth: RecordedMark[] } {
  const boxes: RecordedMark[] = [];
  const teeth: RecordedMark[] = [];
  const page = {
    drawRectangle: ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) =>
      boxes.push({ x: x + width / 2, y: y + height / 2 }),
    drawCircle: ({ x, y }: RecordedMark) => teeth.push({ x, y }),
    drawText: () => undefined,
  } as unknown as PDFPage;
  const font = { widthOfTextAtSize: () => 6 } as unknown as PDFFont;
  drawSelections(page, referral, font);
  return { boxes, teeth };
}

describe('PDF mark correspondence', () => {
  it('draws only the selected ids at their source-paper positions', () => {
    const referral = typicalReferral();
    const marks = recordMarks(referral);
    const expectedBoxes = examsForBranch(referral.branch).flatMap(({ id }, index) =>
      referral.examinations.includes(id) ? [EXAM_BOXES[referral.branch][index]] : []);
    const expectedTeeth = TOOTH_KEYS.flatMap((key, index) =>
      referral.selectedTeeth.includes(key) ? [{
        x: TOOTH_CENTERS[index]!.x, y: TOOTH_CENTERS[index]!.y,
      }] : []);
    expect(marks.boxes).toEqual(expectedBoxes);
    expect(marks.teeth).toEqual(expectedTeeth);
    expect(marks.boxes[1]).not.toEqual(EXAM_BOXES.naurizbay[1]);
  });

  it('marks every paper checkbox and tooth once when all are selected', () => {
    const marks = recordMarks(denseReferral());
    expect(marks.boxes).toHaveLength(25);
    expect(marks.teeth).toHaveLength(32);
    expect(new Set(marks.boxes.map(({ x, y }) => `${x},${y}`)).size).toBe(25);
  });

  it('uses the Manas column for a Manas referral', () => {
    const referral = { ...typicalReferral(), branch: 'manas' as const, examinations: ['opg' as const] };
    expect(recordMarks(referral).boxes).toEqual([EXAM_BOXES.manas[0]]);
  });
});
