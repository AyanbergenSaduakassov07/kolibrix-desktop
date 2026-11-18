import { rgb, type PDFPage, type PDFFont } from 'pdf-lib';
import { EXAMS, VOLUMES } from '../../domain/catalog';
import { TOOTH_KEYS } from '../../domain/tooth';
import type { Referral } from '../../domain/schema';
import { EXAM_BOXES, TOOTH_CENTERS, VOLUME_BOXES } from '../layout/geometry';

const NAVY = rgb(7 / 255, 18 / 255, 71 / 255);
const WHITE = rgb(1, 1, 1);

function markBox(page: PDFPage, x: number, y: number): void {
  page.drawRectangle({ x: x - 3.5, y: y - 3.5, width: 7, height: 7, color: NAVY });
}

function markTooth(page: PDFPage, x: number, y: number, digit: number, font: PDFFont): void {
  page.drawCircle({ x, y, size: 8.5, color: NAVY });
  const label = String(digit);
  page.drawText(label, {
    x: x - font.widthOfTextAtSize(label, 10) / 2,
    y: y - 3.5, size: 10, font, color: WHITE,
  });
}

export function drawSelections(page: PDFPage, referral: Referral, bold: PDFFont): void {
  VOLUMES.forEach(({ id }, index) => {
    const point = VOLUME_BOXES[index];
    if (!point) throw new Error('Volume geometry is incomplete');
    if (referral.scanningVolumes.includes(id)) markBox(page, point.x, point.y);
  });
  EXAMS.forEach(({ id }, index) => {
    const point = EXAM_BOXES[index];
    if (!point) throw new Error('Examination geometry is incomplete');
    if (referral.examinations.includes(id)) markBox(page, point.x, point.y);
  });
  TOOTH_KEYS.forEach((key, index) => {
    if (!referral.selectedTeeth.includes(key)) return;
    const point = TOOTH_CENTERS[index];
    if (!point) throw new Error('Tooth geometry is incomplete');
    const { x, y, digit } = point;
    markTooth(page, x, y, digit, bold);
  });
}
