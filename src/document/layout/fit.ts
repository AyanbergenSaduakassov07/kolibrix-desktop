export interface TextFit {
  readonly lines: readonly string[];
  readonly size: number;
}

export type MeasureText = (text: string, size: number) => number;

function fitAtSize(
  text: string, width: number, maxLines: number, size: number, measure: MeasureText,
): readonly string[] | null {
  const lines: string[] = [];
  let line = '';
  for (const character of Array.from(text)) {
    if (measure(line + character, size) <= width) {
      line += character;
      continue;
    }
    if (!line) return null;
    const space = line.lastIndexOf(' ');
    const carry = space > 0 ? line.slice(space + 1) + character : character;
    if (space > 0 && measure(carry, size) <= width) {
      lines.push(line.slice(0, space + 1));
      line = carry;
    } else {
      lines.push(line);
      line = character;
    }
    if (lines.length >= maxLines) return null;
  }
  if (line) lines.push(line);
  return lines.length <= maxLines ? lines : null;
}

/** Return every source character in at most two lines, or reject the field. */
export function fitText(
  text: string, width: number, maxLines: number, measure: MeasureText,
): TextFit | null {
  if (text === '') return { lines: [], size: 11 };
  for (const size of [11, 10, 9]) {
    const lines = fitAtSize(text, width, maxLines, size, measure);
    if (lines) return { lines, size };
  }
  return null;
}
