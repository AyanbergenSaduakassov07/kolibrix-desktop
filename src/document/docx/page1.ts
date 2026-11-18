import {
  AlignmentType, BorderStyle, ImageRun, Paragraph, Table, TableCell, TableRow,
  WidthType,
} from 'docx';
import { EXAMS, EXAM_GROUPS, VOLUMES } from '../../domain/catalog';
import { TOOTH_KEYS } from '../../domain/tooth';
import type { Referral } from '../../domain/schema';
import type { DocumentAssets } from '../assets/load';
import { NAVY, NO_BORDERS, checkbox, heading, paragraph, spacer, text } from './common';

function header(assets: DocumentAssets): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3900, 3300],
    rows: [new TableRow({ children: [
      new TableCell({ children: [new Paragraph({ children: [new ImageRun({
        type: 'png', data: assets.logo, transformation: { width: 170, height: 88 },
      })] })] }),
      new TableCell({ children: [
        paragraph('+7 (771) 757-0-007'),
        paragraph('xray@kolibrix.kz'),
        new Paragraph({ children: [text('www.kolibrix.kz', 17, true)], spacing: { before: 120, after: 0 } }),
      ] }),
    ], cantSplit: true })],
  });
}

function volumes(referral: Referral): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [1800, 1800, 1800, 1800],
    rows: [new TableRow({ children: VOLUMES.map(({ id, labelRu }) => new TableCell({
      children: [checkbox(labelRu, referral.scanningVolumes.includes(id), 13)],
    })), cantSplit: true })],
  });
}

function toothChart(referral: Referral): Table {
  const rows = [0, 1].map((row) => new TableRow({
    cantSplit: true,
    children: TOOTH_KEYS.slice(row * 16, row * 16 + 16).map((key, index) => {
      const selected = referral.selectedTeeth.includes(key);
      return new TableCell({
        width: { size: 450, type: WidthType.DXA },
        shading: selected ? { fill: NAVY } : undefined,
        borders: {
          ...(row === 0 ? { bottom: { style: BorderStyle.SINGLE, size: 8, color: '00BECC' } } : {}),
          ...(index === 7 ? { right: { style: BorderStyle.SINGLE, size: 8, color: '00BECC' } } : {}),
        },
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [text(key.slice(-1), 20, true, selected ? 'FFFFFF' : NAVY)],
          spacing: { before: 230, after: 230 },
        })],
      });
    }),
  }));
  return new Table({ columnWidths: Array(16).fill(450), rows });
}

function groupParagraphs(group: string, referral: Referral): Paragraph[] {
  const title = EXAM_GROUPS.find(({ id }) => id === group)?.titleRu;
  if (!title) throw new Error('Unknown examination group');
  return [heading(title, 16), ...EXAMS.filter(({ group: id }) => id === group)
    .map(({ id, labelRu }) => checkbox(labelRu, referral.examinations.includes(id), 14))];
}

function exams(referral: Referral): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3600, 3600],
    rows: [new TableRow({ cantSplit: true, children: [
      new TableCell({ children: [
        ...groupParagraphs('2d', referral), ...groupParagraphs('cbct', referral),
      ] }),
      new TableCell({ children: [
        ...groupParagraphs('ent', referral), ...groupParagraphs('combo', referral),
        ...groupParagraphs('analysis', referral),
      ] }),
    ] })],
  });
}

export function pageOne(referral: Referral, assets: DocumentAssets): readonly (Paragraph | Table)[] {
  return [
    header(assets),
    heading('ОРИЕНТИРОВОЧНЫЙ ОБЪЁМ СКАНИРОВАНИЯ ПО ВОЗРАСТАНИЮ', 16),
    volumes(referral),
    spacer(36),
    heading('ОБЛАСТЬ ИНТЕРЕСА', 17),
    toothChart(referral),
    spacer(10),
    exams(referral),
  ];
}
