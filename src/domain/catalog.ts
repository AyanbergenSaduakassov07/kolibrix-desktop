import type { BranchId } from './branch';

export const EXAM_GROUPS = [
  { id: '2d', titleRu: '2D-исследования и КЛКТ' },
  { id: 'ent', titleRu: 'КТ в оториноларингологии' },
  { id: 'combo', titleRu: 'Комбинированные исследования' },
  { id: 'analysis', titleRu: 'Анализ' },
] as const;

export type ExamGroup = (typeof EXAM_GROUPS)[number]['id'];

const BOTH = ['naurizbay', 'manas'] as const;
const NAURIZBAY = ['naurizbay'] as const;

/**
 * Order is the printed order of the form; each branch column is this list filtered by `branches`
 * (the PDF geometry relies on that). Labels are copied from the form.
 */
export const EXAMS = [
  { id: 'opg', group: '2d', branches: BOTH, labelRu: 'Панорамный снимок зубов (ОПТГ)' },
  { id: 'cbct-segment', group: '2d', branches: BOTH, labelRu: '3D-снимок сегмента' },
  { id: 'cbct-one-jaw', group: '2d', branches: BOTH, labelRu: '3D-снимок одной челюсти' },
  { id: 'cbct-two-jaws', group: '2d', branches: BOTH, labelRu: '3D-снимок обеих челюстей' },
  { id: 'cbct-tmj', group: '2d', branches: BOTH, labelRu: '3D-снимок ВНЧС (без челюстей)' },
  { id: 'trg-direct-lateral', group: '2d', branches: NAURIZBAY, labelRu: 'ТРГ в прямой или боковой проекции (расчёт включён)' },
  { id: 'cbct-two-jaws-tmj', group: '2d', branches: NAURIZBAY, labelRu: '3D-снимок обеих челюстей с ВНЧС' },
  { id: 'cbct-two-jaws-tmj-open-closed', group: '2d', branches: NAURIZBAY, labelRu: '3D-снимок обеих челюстей с ВНЧС с закрытым и открытым ртом' },
  { id: 'cbct-facial-skeleton', group: '2d', branches: NAURIZBAY, labelRu: '3D-снимок лицевого скелета (макс. объём)' },
  { id: 'ent-nose', group: 'ent', branches: BOTH, labelRu: 'КЛКТ костей носа (с описанием)' },
  { id: 'ent-sinuses', group: 'ent', branches: BOTH, labelRu: 'КЛКТ ППН (с описанием)' },
  { id: 'ent-temporal', group: 'ent', branches: BOTH, labelRu: 'КЛКТ височных костей (с описанием)' },
  { id: 'ent-sinuses-temporal', group: 'ent', branches: BOTH, labelRu: 'КЛКТ ППН и височных костей (с описанием)' },
  { id: 'combo-two-jaws-opg', group: 'combo', branches: BOTH, labelRu: '3D-снимок обеих челюстей + ОПТГ' },
  { id: 'combo-two-jaws-sinuses', group: 'combo', branches: BOTH, labelRu: '3D-снимок обеих челюстей + ППН' },
  { id: 'combo-two-jaws-trg', group: 'combo', branches: NAURIZBAY, labelRu: '3D-снимок обеих челюстей + ТРГ' },
  { id: 'combo-two-jaws-tmj-trg', group: 'combo', branches: NAURIZBAY, labelRu: '3D-снимок обеих челюстей с ВНЧС + ТРГ' },
  { id: 'combo-opg-trg', group: 'combo', branches: NAURIZBAY, labelRu: 'ОПТГ + ТРГ' },
  { id: 'combo-tmj-open-closed-trg', group: 'combo', branches: NAURIZBAY, labelRu: 'КЛКТ ВНЧС с закрытым и открытым ртом + ТРГ' },
  { id: 'analysis-diagnocat', group: 'analysis', branches: BOTH, labelRu: '3D-описание в Diagnocat' },
  { id: 'analysis-segmentation', group: 'analysis', branches: BOTH, labelRu: '3D-сегментация' },
  { id: 'analysis-trg-author', group: 'analysis', branches: BOTH, labelRu: 'Авторский расчёт ТРГ' },
  { id: 'analysis-cephalometric', group: 'analysis', branches: BOTH, labelRu: '3D-цефалометрический анализ' },
  { id: 'analysis-implants', group: 'analysis', branches: BOTH, labelRu: 'Измерения для планирования имплантации' },
  { id: 'analysis-all-teeth', group: 'analysis', branches: BOTH, labelRu: '3D-описание всех зубов врачом-экспертом' },
] as const satisfies readonly {
  id: string; group: ExamGroup; branches: readonly BranchId[]; labelRu: string;
}[];

export type Exam = (typeof EXAMS)[number];
export type ExamId = Exam['id'];

export function getExamById(id: string): Exam | undefined {
  return EXAMS.find((exam) => exam.id === id);
}

export function examsForBranch(branch: BranchId): readonly Exam[] {
  return EXAMS.filter((exam) => (exam.branches as readonly BranchId[]).includes(branch));
}

export function isExamInBranch(id: string, branch: BranchId): boolean {
  return examsForBranch(branch).some((exam) => exam.id === id);
}
