import type { BranchId } from '../../domain/branch';

/**
 * Measured from src/document/assets/referral-template.pdf (2026-12 form, Corel export),
 * rasterised at 144 dpi: boxes and tooth digits found with OpenCV, converted to PDF points.
 * Origin is the bottom-left corner, as in pdf-lib.
 */
export const PAGE = { width: 419.5276, height: 595.2756 } as const;

export interface Point { readonly x: number; readonly y: number }
export interface ToothCenter extends Point { readonly digit: number }

const column = (x: number, ys: readonly number[]): Point[] => ys.map((y) => ({ x, y }));

/** Box centres per branch column, top to bottom = the catalog order filtered by branch. */
export const EXAM_BOXES: Readonly<Record<BranchId, readonly Point[]>> = {
  naurizbay: [
    ...column(26.0, [356.5, 345.0, 334.0, 322.5, 311.0, 300.0, 278.5, 267.0, 249.0]),
    ...column(26.0, [217.0, 205.5, 194.0, 183.0]),
    ...column(26.8, [151.0, 140.0, 128.5, 117.0, 106.0, 94.5]),
    ...column(26.8, [70.5, 59.0, 48.0, 36.5, 25.0, 14.0]),
  ],
  manas: [
    ...column(236.2, [356.5, 345.0, 334.0, 322.5, 311.0]),
    ...column(236.2, [287.5, 276.0, 264.5, 253.5]),
    ...column(236.2, [220.5, 209.0]),
    ...column(236.8, [183.5, 172.0, 160.5, 149.5, 138.0, 126.5]),
  ],
};

const digits = [8, 7, 6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 6, 7, 8];
const toothXs = [68.5, 86.0, 103.5, 121.0, 138.2, 155.5, 173.2, 189.8,
  228.0, 246.2, 263.5, 281.2, 298.8, 316.0, 333.2, 350.8];

/** Index matches TOOTH_KEYS in the domain tooth module (upper row first). */
export const TOOTH_CENTERS: readonly ToothCenter[] = [466.0, 437.0].flatMap((y) =>
  toothXs.map((x, index) => ({ x, y, digit: digits[index]! })));

/** `y` is the first baseline, just above the first printed rule; `pitch` is the rule spacing. */
export const ENTRY_BOXES = {
  doctorName: { x: 20, y: 446.8, width: 173, maxLines: 2, pitch: 12.7 },
  patientName: { x: 226.5, y: 446.8, width: 173, maxLines: 2, pitch: 12.7 },
  doctorPhone: { x: 20, y: 403.6, width: 173, maxLines: 1, pitch: 13.2 },
  patientPhone: { x: 226.5, y: 403.6, width: 173, maxLines: 1, pitch: 13.2 },
} as const;
