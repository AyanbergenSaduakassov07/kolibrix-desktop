import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EXAMS, VOLUMES } from '../src/domain/catalog';
import { TOOTH_KEYS } from '../src/domain/tooth';
import type { Referral } from '../src/domain/schema';
import type { DocumentAssets } from '../src/document/assets/load';

export function typicalReferral(): Referral {
  return {
    schemaVersion: 1,
    doctor: { nameOrClinic: 'Клиника Пример', phone: '+7 (700) 111-22-33' },
    patient: { fullName: 'Мария Тестовая', phone: '+7 (701) 444-55-66' },
    scanningVolumes: ['one-jaw'],
    selectedTeeth: ['Ua8', 'Ub1', 'La5', 'Lb3'],
    examinations: ['opg', 'cbct-one-jaw', 'analysis-diagnocat'],
    createdAt: '2026-11-18T09:00:00.000Z',
  };
}

export function denseReferral(): Referral {
  return {
    ...typicalReferral(),
    doctor: { nameOrClinic: 'Клиника Специализированной Диагностики', phone: '+7 (700) 111-22-33' },
    patient: { fullName: 'Александра Николаевна Тестовая', phone: '+7 (701) 444-55-66' },
    scanningVolumes: VOLUMES.map(({ id }) => id),
    selectedTeeth: [...TOOTH_KEYS],
    examinations: EXAMS.map(({ id }) => id),
  };
}

function readAsset(name: string): Uint8Array {
  return new Uint8Array(readFileSync(resolve(process.cwd(), 'src/document/assets', name)));
}

export function testAssets(): DocumentAssets {
  return {
    template: readAsset('referral-template.pdf'),
    regular: readAsset('Montserrat-Regular.ttf'),
    bold: readAsset('Montserrat-Bold.ttf'),
    logo: readAsset('logo.png'),
    map: readAsset('map.png'),
    qr: readAsset('qr.png'),
    mark: readAsset('mark.png'),
  };
}
