import {
  AlignmentType, BorderStyle, ImageRun, Paragraph, Table, TableCell, TableRow,
} from 'docx';
import type { DocumentAssets } from '../assets/load';
import type { PreparedReferral } from '../layout/prepare';
import { NAVY, NO_BORDERS, centered, heading, paragraph, spacer, text } from './common';

function valueLine(value: string): Paragraph {
  return new Paragraph({
    children: [text(value, 18)],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: NAVY } },
    spacing: { before: 100, after: 160, line: 260 },
  });
}

function details(title: string, label: string, lines: readonly string[], phone: string): TableCell {
  return new TableCell({ children: [
    heading(title, 18),
    paragraph(label),
    valueLine(lines[0] ?? ''),
    valueLine(lines[1] ?? ''),
    new Paragraph({ children: [text('Телефон')], spacing: { before: 250, after: 0 } }),
    valueLine(phone),
  ] });
}

function people(prepared: PreparedReferral): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3600, 3600],
    rows: [new TableRow({ cantSplit: true, children: [
      details('ДАННЫЕ ВРАЧА/КЛИНИКИ', 'Врач/клиника',
        prepared.doctorName.lines, prepared.referral.doctor.phone),
      details('ДАННЫЕ ПАЦИЕНТА', 'ФИО пациента',
        prepared.patientName.lines, prepared.referral.patient.phone),
    ] })],
  });
}

function schedule(assets: DocumentAssets): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3600, 3600],
    rows: [new TableRow({ cantSplit: true, children: [
      new TableCell({ children: [new Paragraph({ children: [
        new ImageRun({ type: 'png', data: assets.mark, transformation: { width: 28, height: 36 } }),
        text('  ГРАФИК', 26, true),
      ] }), paragraph('              работы')] }),
      new TableCell({ children: [
        centered('с 09:00 до 20:00', 22, true),
        centered('БЕЗ ВЫХОДНЫХ', 22, true),
      ] }),
    ] })],
  });
}

function location(assets: DocumentAssets): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3600, 3600],
    rows: [new TableRow({ cantSplit: true, children: [
      new TableCell({ children: [new Paragraph({ children: [new ImageRun({
        type: 'png', data: assets.map, transformation: { width: 185, height: 181 },
      })] })] }),
      new TableCell({ children: [new Paragraph({ children: [new ImageRun({
        type: 'png', data: assets.qr, transformation: { width: 180, height: 180 },
      })] })] }),
    ] })],
  });
}

export function pageTwo(prepared: PreparedReferral, assets: DocumentAssets): readonly (Paragraph | Table)[] {
  return [
    people(prepared),
    spacer(145),
    schedule(assets),
    spacer(25),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [text('3D/2D СНИМКИ', 20, true)],
      spacing: { before: 150, after: 130 } }),
    location(assets),
    spacer(15),
    centered('Улица Наурызбай Батыра, 66, улица Айтеке би, 85, Алматы', 14),
    new Paragraph({ alignment: AlignmentType.CENTER,
      children: [text('ДИАГНОСТИКА ЗУБОЧЕЛЮСТНОЙ ОБЛАСТИ ПО ДОСТУПНЫМ ЦЕНАМ', 14, true)],
      spacing: { before: 150, after: 0 } }),
  ];
}
