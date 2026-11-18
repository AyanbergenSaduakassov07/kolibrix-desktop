export const EXAM_GROUPS = [
  { id: '2d', titleRu: '2D' },
  { id: 'cbct', titleRu: 'КЛКТ 3D' },
  { id: 'ent', titleRu: 'КТ-ЛОР' },
  { id: 'combo', titleRu: 'Комбо-исследования' },
  { id: 'analysis', titleRu: 'Анализ' },
] as const;

export type ExamGroup = (typeof EXAM_GROUPS)[number]['id'];

export const VOLUMES = [
  { id: 'segment', group: 'volume', labelRu: 'Сегмент (3-4 зуба)' },
  { id: 'one-jaw', group: 'volume', labelRu: 'Одна челюсть' },
  { id: 'both-jaws', group: 'volume', labelRu: 'Обе челюсти' },
  { id: 'facial-skeleton-tmj', group: 'volume', labelRu: 'Лицевой скелет/ВНЧС' },
] as const;

export const EXAMS = [
  { id: 'opg', group: '2d', labelRu: 'Оптг' },
  { id: 'trg-direct-lateral', group: '2d', labelRu: 'ТРГ прямой/боковой' },
  { id: 'trg-calculation-analysis', group: '2d', labelRu: 'ТРГ расчет и анализ' },
  { id: 'cbct-segment', group: 'cbct', labelRu: '3D сегмент 4*5' },
  { id: 'cbct-one-jaw', group: 'cbct', labelRu: '3D Одна челюсть 10*6' },
  { id: 'cbct-two-jaws', group: 'cbct', labelRu: '3D Две челюсти 10*10' },
  { id: 'cbct-two-jaws-tmj', group: 'cbct', labelRu: '3D Две челюсти с ВНЧС 20*10' },
  { id: 'cbct-tmj-closed', group: 'cbct', labelRu: '3D ВНЧС с закр ртом' },
  { id: 'cbct-tmj-closed-open', group: 'cbct', labelRu: '3D ВНЧС с закр и откр ртом' },
  { id: 'cbct-facial-skeleton', group: 'cbct', labelRu: '3D лицевого склета - максимальный объем' },
  { id: 'cbct-hand', group: 'cbct', labelRu: '3D кисти (с описанием)' },
  { id: 'ent-sinuses', group: 'ent', labelRu: 'КТ ППН ЛОР (с описанием)' },
  { id: 'ent-nose', group: 'ent', labelRu: 'КТ Нос ЛОР (с описанием)' },
  { id: 'ent-temporal-bones', group: 'ent', labelRu: 'КТ Височные кости ЛОР (с описанием)' },
  { id: 'ent-facial-skeleton', group: 'ent', labelRu: 'КТ лицевого скелета ЛОР (с описанием)' },
  { id: 'combo-two-jaws-trg', group: 'combo', labelRu: '3D две челюсти+ТРГ' },
  { id: 'combo-tmj-trg', group: 'combo', labelRu: '3D с ВНЧС+ТРГ' },
  { id: 'combo-opg-trg', group: 'combo', labelRu: 'ОПТГ+ТРГ' },
  { id: 'combo-tmj-closed-open-trg', group: 'combo', labelRu: 'ВНЧС с закр т откр ртом+ТРГ' },
  { id: 'combo-two-jaws-sinuses', group: 'combo', labelRu: '3D две челюсти + ППН' },
  { id: 'combo-two-jaws-opg', group: 'combo', labelRu: '3D две челюсти+ ОПТГ' },
  { id: 'analysis-external', group: 'analysis', labelRu: 'Описание стороннего исследования' },
  { id: 'analysis-diagnocat', group: 'analysis', labelRu: '3D анализ Diagnocat' },
  { id: 'analysis-implants', group: 'analysis', labelRu: 'Замеры под импланты' },
  { id: 'analysis-all-teeth', group: 'analysis', labelRu: 'Рентгенологическое описание всех зубов, врачом экспертом' },
] as const satisfies readonly { id: string; group: ExamGroup; labelRu: string }[];

export type VolumeId = (typeof VOLUMES)[number]['id'];
export type ExamId = (typeof EXAMS)[number]['id'];

export function getVolumeById(id: string): (typeof VOLUMES)[number] | undefined {
  return VOLUMES.find((volume) => volume.id === id);
}

export function getExamById(id: string): (typeof EXAMS)[number] | undefined {
  return EXAMS.find((exam) => exam.id === id);
}
