import {
  AlignmentType, BorderStyle, ImageRun, Paragraph, Table, TableCell, TableRow,
  WidthType,
} from 'docx';
import { BRANCHES, type BranchId } from '../../domain/branch';
import { EXAM_GROUPS, examsForBranch } from '../../domain/catalog';
import { TOOTH_KEYS } from '../../domain/tooth';
import type { Referral } from '../../domain/schema';
import type { DocumentAssets } from '../assets/load';
import { NAVY, NO_BORDERS, checkbox, heading, paragraph, text } from './common';

function header(assets: DocumentAssets): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3900, 3300],
    rows: [new TableRow({ children: [
      new TableCell({ children: [new Paragraph({ children: [new ImageRun({
        type: 'png', data: assets.logo, transformation: { width: 120, height: 62 },
      })] })] }),
      new TableCell({ children: [
        paragraph('+7 (771) 757-0-007'),
        paragraph('kolibrixray@gmail.com'),
        new Paragraph({ children: [text('www.kolibrix.kz', 17, true)], spacing: { before: 120, after: 0 } }),
      ] }),
    ], cantSplit: true })],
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
          spacing: { before: 150, after: 150 },
        })],
      });
    }),
  }));
  return new Table({ columnWidths: Array(16).fill(450), rows });
}

function branchColumn(branch: BranchId, referral: Referral): TableCell {
  const info = BRANCHES.find(({ id }) => id === branch);
  if (!info) throw new Error('Unknown branch');
  const exams = examsForBranch(branch);
  const selected = referral.branch === branch;
  return new TableCell({ children: [
    new Paragraph({
      children: [text(info.addressRu, 17, true, 'FFFFFF')],
      shading: { fill: '2689C2' },
      spacing: { before: 0, after: 0, line: 230 },
    }),
    new Paragraph({
      children: [text(info.deviceRu, 15, false, 'FFFFFF')],
      shading: { fill: '2689C2' },
      spacing: { before: 0, after: 60, line: 220 },
    }),
    ...EXAM_GROUPS.flatMap(({ id, titleRu }) => {
      const items = exams.filter(({ group }) => group === id);
      return items.length === 0 ? [] : [
        heading(titleRu, 15),
        ...items.map(({ id: examId, labelRu }) =>
          checkbox(labelRu, selected && referral.examinations.includes(examId), 13)),
      ];
    }),
  ] });
}

function exams(referral: Referral): Table {
  return new Table({
    borders: NO_BORDERS,
    columnWidths: [3600, 3600],
    rows: [new TableRow({ children: [
      branchColumn('naurizbay', referral), branchColumn('manas', referral),
    ] })],
  });
}

export function pageOne(referral: Referral, assets: DocumentAssets): readonly (Paragraph | Table)[] {
  return [
    header(assets),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [text('НАПРАВЛЕНИЕ НА ИССЛЕДОВАНИЕ', 24, true)],
      spacing: { before: 60, after: 60 },
    }),
    heading('ОБЛАСТЬ ИНТЕРЕСА', 16),
    toothChart(referral),
    paragraph('Отметьте исследование в столбце нужного филиала', { alignment: AlignmentType.CENTER }),
    exams(referral),
  ];
}
