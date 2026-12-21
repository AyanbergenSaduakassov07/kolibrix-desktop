/** Branches printed on the 2026-12 referral form (reference/napravlenie-2026-12.pdf). */
export const BRANCHES = [
  {
    id: 'naurizbay',
    addressRu: 'ул. Наурызбай батыра, 66',
    deviceRu: 'Planmeca Viso G7',
    hoursRu: 'Ежедневно 09:00–20:00',
  },
  {
    id: 'manas',
    addressRu: 'ул. Манаса, 89',
    deviceRu: 'Planmeca ProMax 3D Classic',
    hoursRu: 'Пн–Пт 09:00–18:00, Сб 10:00–16:00, Вс — выходной',
  },
] as const;

export type BranchId = (typeof BRANCHES)[number]['id'];

export function getBranchById(id: string): (typeof BRANCHES)[number] | undefined {
  return BRANCHES.find((branch) => branch.id === id);
}
