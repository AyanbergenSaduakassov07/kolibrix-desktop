/** Measured from reference/1.pdf rendered at exactly 144 dpi (2 px per PDF point). */
export const PAGE = { width: 419, height: 595 } as const;

interface Point { readonly x: number; readonly y: number }
export interface ToothCenter extends Point { readonly digit: number }

const box = (left: number, top: number, width = 19, height = 19): Point => ({
  x: (left + width / 2) / 2,
  y: PAGE.height - (top + height / 2) / 2,
});

/** Printed order follows the four volume ids in the domain catalog. */
export const VOLUME_BOXES: readonly Point[] = [
  box(95, 260, 18), box(312, 260), box(498, 260), box(713, 260),
];

/** Printed order follows the five domain exam groups (3, 8, 4, 6, 4). */
export const EXAM_BOXES: readonly Point[] = [
  ...[605, 639, 673].map((top) => box(54, top)),
  ...[784, 818, 852, 886, 920, 954, 986, 1034].map((top) => box(53, top)),
  ...[605, 639, 673, 707].map((top) => box(460, top)),
  ...[786, 820, 854, 888, 922, 952].map((top) => box(460, top)),
  ...[1017, 1051, 1085, 1137].map((top) => box(460, top)),
];

const digits = [8, 7, 6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 6, 7, 8];
const toothXs = [97, 137, 177, 217, 257, 297, 337, 377,
  463, 503, 543, 583, 623, 663, 703, 743];

/** Index matches TOOTH_KEYS in the domain tooth module. */
export const TOOTH_CENTERS: readonly ToothCenter[] = [431, 497].flatMap((top) =>
  toothXs.map((left, index) => ({
    x: left / 2,
    y: PAGE.height - top / 2,
    digit: digits[index]!,
  })));

export const ENTRY_BOXES = {
  doctorName: { x: 20, y: 438, width: 173, maxLines: 2 },
  patientName: { x: 226, y: 438, width: 173, maxLines: 2 },
  doctorPhone: { x: 20, y: 349, width: 173, maxLines: 1 },
  patientPhone: { x: 226, y: 349, width: 173, maxLines: 1 },
} as const;
