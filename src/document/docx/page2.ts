import { BorderStyle, ImageRun, Paragraph, Table, TableCell, TableRow } from 'docx';
import { BRANCHES, type BranchId } from '../../domain/branch';
import type { DocumentAssets } from '../assets/load';
import type { PreparedReferral } from '../layout/prepare';
import { NAVY, NO_BORDERS, heading, paragraph, spacer, text } from './common';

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

function branchBlock(branch: BranchId, assets: DocumentAssets): TableCell {
  const info = BRANCHES.find(({ id }) => id === branch);
  if (!info) throw new Error('Unknown branch');
  const map = branch === 'naurizbay' ? assets.mapNaurizbay : assets.mapManas;
  return new TableCell({ children: [
    new Paragraph({ children: [text(info.addressRu, 20, true)], spacing: { before: 0, after: 80 } }),
    new Paragraph({ children: [new ImageRun({
      type: 'png', data: map, transformation: { width: 170, height: 166 },
    })], spacing: { before: 0, after: 120 } }),
    new Paragraph({ children: [
      new ImageRun({ type: 'png', data: assets.mark, transformation: { width: 20, height: 26 } }),
      text('  ГРАФИК работы', 22, true),
    ], spacing: { before: 0, after: 60 } }),
    new Paragraph({ children: [text(info.hoursRu, 18, true)] }),
  ] });
}

function location(assets: DocumentAssets): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3600, 3600],
    rows: [new TableRow({ cantSplit: true, children: [
      branchBlock('naurizbay', assets), branchBlock('manas', assets),
    ] })],
  });
}

export function pageTwo(prepared: PreparedReferral, assets: DocumentAssets): readonly (Paragraph | Table)[] {
  return [
    people(prepared),
    spacer(40),
    new Paragraph({ children: [text('КАК ДОБРАТЬСЯ', 22, true)], spacing: { before: 0, after: 100 } }),
    location(assets),
  ];
}
