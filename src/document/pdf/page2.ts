import { rgb, type PDFPage, type PDFFont } from 'pdf-lib';
import { ENTRY_BOXES } from '../layout/geometry';
import type { PreparedReferral } from '../layout/prepare';
import type { TextFit } from '../layout/fit';

const NAVY = rgb(7 / 255, 18 / 255, 71 / 255);

function drawField(
  page: PDFPage, font: PDFFont, fit: TextFit,
  box: { x: number; y: number; pitch: number },
): void {
  fit.lines.forEach((line, index) => page.drawText(line, {
    x: box.x, y: box.y - index * box.pitch, size: fit.size, font, color: NAVY,
  }));
}

export function drawFields(page: PDFPage, font: PDFFont, prepared: PreparedReferral): void {
  drawField(page, font, prepared.doctorName, ENTRY_BOXES.doctorName);
  drawField(page, font, prepared.patientName, ENTRY_BOXES.patientName);
  drawField(page, font, prepared.doctorPhone, ENTRY_BOXES.doctorPhone);
  drawField(page, font, prepared.patientPhone, ENTRY_BOXES.patientPhone);
}
