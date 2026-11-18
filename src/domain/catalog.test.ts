import { describe, expect, it } from 'vitest';
import { EXAM_GROUPS, EXAMS, VOLUMES, getExamById, getVolumeById } from './catalog';

describe('catalog', () => {
  it('preserves every form label in printed order', () => {
    expect([...VOLUMES, ...EXAMS].map(({ labelRu }) => labelRu)).toEqual([
      'Сегмент (3-4 зуба)',
      'Одна челюсть',
      'Обе челюсти',
      'Лицевой скелет/ВНЧС',
      'Оптг',
      'ТРГ прямой/боковой',
      'ТРГ расчет и анализ',
      '3D сегмент 4*5',
      '3D Одна челюсть 10*6',
      '3D Две челюсти 10*10',
      '3D Две челюсти с ВНЧС 20*10',
      '3D ВНЧС с закр ртом',
      '3D ВНЧС с закр и откр ртом',
      '3D лицевого склета - максимальный объем',
      '3D кисти (с описанием)',
      'КТ ППН ЛОР (с описанием)',
      'КТ Нос ЛОР (с описанием)',
      'КТ Височные кости ЛОР (с описанием)',
      'КТ лицевого скелета ЛОР (с описанием)',
      '3D две челюсти+ТРГ',
      '3D с ВНЧС+ТРГ',
      'ОПТГ+ТРГ',
      'ВНЧС с закр т откр ртом+ТРГ',
      '3D две челюсти + ППН',
      '3D две челюсти+ ОПТГ',
      'Описание стороннего исследования',
      '3D анализ Diagnocat',
      'Замеры под импланты',
      'Рентгенологическое описание всех зубов, врачом экспертом',
    ]);
  });

  it('has 4 volumes and 25 unique exams in the five form groups', () => {
    expect(VOLUMES).toHaveLength(4);
    expect(EXAMS).toHaveLength(25);
    expect(EXAM_GROUPS.map(({ titleRu }) => titleRu)).toEqual([
      '2D', 'КЛКТ 3D', 'КТ-ЛОР', 'Комбо-исследования', 'Анализ',
    ]);
    expect(EXAM_GROUPS.map(({ id }) => EXAMS.filter((exam) => exam.group === id).length))
      .toEqual([3, 8, 4, 6, 4]);
    expect(new Set(EXAMS.map(({ id }) => id)).size).toBe(25);
    expect(new Set(VOLUMES.map(({ id }) => id)).size).toBe(4);
    expect([...VOLUMES, ...EXAMS].every(({ id }) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  });

  it('looks up catalog items by stable id', () => {
    expect(getExamById('opg')?.labelRu).toBe('Оптг');
    expect(getVolumeById('one-jaw')?.labelRu).toBe('Одна челюсть');
    expect(getExamById('missing')).toBeUndefined();
    expect(getVolumeById('missing')).toBeUndefined();
  });
});
