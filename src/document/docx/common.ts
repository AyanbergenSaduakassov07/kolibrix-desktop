import { AlignmentType, BorderStyle, CheckBox, Paragraph, TextRun, type IParagraphOptions } from 'docx';

export const NAVY = '071247';
export const BLUE = '1D43FD';
const none = { style: BorderStyle.NONE };
export const NO_BORDERS = {
  top: none, bottom: none, left: none, right: none,
  insideHorizontal: none, insideVertical: none,
};

export function spacer(points: number): Paragraph {
  return new Paragraph({ spacing: { before: 0, after: points * 20 } });
}

export function text(value: string, size = 16, bold = false, color = NAVY): TextRun {
  return new TextRun({ text: value, font: 'Montserrat', size, bold, color });
}

export function paragraph(value: string, options: Partial<IParagraphOptions> = {}): Paragraph {
  return new Paragraph({
    children: [text(value)],
    spacing: { before: 0, after: 0, line: 220 },
    ...options,
  });
}

export function heading(value: string, size = 19): Paragraph {
  return new Paragraph({
    children: [text(value, size, true)],
    spacing: { before: 150, after: 75, line: 220 },
  });
}

export function checkbox(label: string, checked: boolean, size = 15): Paragraph {
  return new Paragraph({
    children: [
      new CheckBox({ checked, alias: label }),
      text(`  ${label}`, size),
    ],
    spacing: { before: 0, after: 0, line: 260 },
  });
}

export function centered(value: string, size = 16, bold = false): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [text(value, size, bold)],
    spacing: { before: 0, after: 0, line: 220 },
  });
}
