import { rgb, type PDFPage, type PDFFont } from 'pdf-lib';
import { examsForBranch } from '../../domain/catalog';
import { TOOTH_KEYS } from '../../domain/tooth';
import type { Referral } from '../../domain/schema';
import { EXAM_BOXES, TOOTH_CENTERS } from '../layout/geometry';

const NAVY = rgb(7 / 255, 18 / 255, 71 / 255);
const WHITE = rgb(1, 1, 1);

function markBox(page: PDFPage, x: number, y: number): void {
  page.drawRectangle({ x: x - 2.4, y: y - 2.4, width: 4.8, height: 4.8, color: NAVY });
}

function markTooth(page: PDFPage, x: number, y: number, digit: number, font: PDFFont): void {
  page.drawCircle({ x, y, size: 8, color: NAVY });
  const label = String(digit);
  page.drawText(label, {
    x: x - font.widthOfTextAtSize(label, 9.5) / 2,
    y: y - 3.3, size: 9.5, font, color: WHITE,
  });
}

export function drawSelections(page: PDFPage, referral: Referral, bold: PDFFont): void {
  const boxes = EXAM_BOXES[referral.branch];
  const exams = examsForBranch(referral.branch);
  if (boxes.length !== exams.length) throw new Error('Examination geometry is incomplete');
  exams.forEach(({ id }, index) => {
    if (referral.examinations.includes(id)) markBox(page, boxes[index]!.x, boxes[index]!.y);
  });
  TOOTH_KEYS.forEach((key, index) => {
    if (!referral.selectedTeeth.includes(key)) return;
    const point = TOOTH_CENTERS[index];
    if (!point) throw new Error('Tooth geometry is incomplete');
    markTooth(page, point.x, point.y, point.digit, bold);
  });
}
