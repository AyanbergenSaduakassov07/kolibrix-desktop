import { rgb, type PDFPage, type PDFFont } from 'pdf-lib';
import { EXAMS, VOLUMES } from '../../domain/catalog';
import { EXAM_BOXES, VOLUME_BOXES } from '../layout/geometry';

const NAVY = rgb(7 / 255, 18 / 255, 71 / 255);

/** The source artwork outlines text. This invisible layer makes its labels searchable. */
export function drawSemanticLabels(page1: PDFPage, page2: PDFPage, font: PDFFont): void {
  VOLUMES.forEach(({ labelRu }, index) => {
    const point = VOLUME_BOXES[index];
    if (!point) throw new Error('Volume geometry is incomplete');
    page1.drawText(labelRu, {
      x: point.x, y: point.y - 15, font, size: 1, color: NAVY, opacity: 0,
    });
  });
  EXAMS.forEach(({ labelRu }, index) => {
    const point = EXAM_BOXES[index];
    if (!point) throw new Error('Examination geometry is incomplete');
    page1.drawText(labelRu, {
      x: point.x + 10, y: point.y, font, size: 1, color: NAVY, opacity: 0,
    });
  });
  for (const label of [
    'Врач/клиника', 'ФИО пациента', 'Телефон',
    '+7 (771) 757-0-007', 'xray@kolibrix.kz', 'www.kolibrix.kz',
    'с 09:00 до 20:00', 'БЕЗ ВЫХОДНЫХ', '3D/2D СНИМКИ',
    'Улица Наурызбай Батыра, 66, улица Айтеке би, 85, Алматы',
  ]) {
    page2.drawText(label, { x: 15, y: 10, font, size: 1, color: NAVY, opacity: 0 });
  }
}
