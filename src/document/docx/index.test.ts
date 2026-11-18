import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { EXAMS, VOLUMES } from '../../domain/catalog';
import { renderReferralDocxWithAssets } from './index';
import { denseReferral, testAssets, typicalReferral } from '../../../tests/fixtures';

const assets = testAssets();
const soffice = spawnSync('soffice', ['--version']).status === 0;

function archiveEntry(bytes: Uint8Array, entry: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'kolibrix-docx-'));
  const path = join(dir, 'referral.docx');
  writeFileSync(path, bytes);
  return execFileSync('unzip', ['-p', path, entry], { encoding: 'utf8' });
}

function archiveManifest(bytes: Uint8Array): string {
  const dir = mkdtempSync(join(tmpdir(), 'kolibrix-zip-'));
  const path = join(dir, 'referral.docx');
  writeFileSync(path, bytes);
  return execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' });
}

async function wordPageCount(bytes: Uint8Array): Promise<number> {
  const dir = mkdtempSync(join(tmpdir(), 'kolibrix-word-'));
  const path = join(dir, 'referral.docx');
  writeFileSync(path, bytes);
  const profile = pathToFileURL(join(dir, 'profile')).href;
  execFileSync('soffice', [`-env:UserInstallation=${profile}`, '--headless',
    '--convert-to', 'pdf', '--outdir', dir, path]);
  return (await PDFDocument.load(new Uint8Array(readFileSync(join(dir, 'referral.pdf'))))).getPageCount();
}

describe('editable DOCX export', () => {
  it('rejects invalid input before packing', async () => {
    await expect(renderReferralDocxWithAssets({}, assets)).rejects.toMatchObject({ code: 'invalid_input' });
  });

  it('writes editable fields and 29 checkbox controls with corresponding states', async () => {
    const referral = typicalReferral();
    const { bytes, fit } = await renderReferralDocxWithAssets(referral, assets);
    expect(Array.from(bytes.slice(0, 2))).toEqual([0x50, 0x4b]);
    expect(fit.overflow).toEqual([]);
    const xml = archiveEntry(bytes, 'word/document.xml');
    expect(xml).toContain('Мария Тестовая');
    expect(xml).toContain('Клиника Пример');
    expect(xml).toContain('w:pgSz w:w="8390" w:h="11905"');
    expect((xml.match(/<w14:checkbox/g) ?? [])).toHaveLength(29);
    expect((xml.match(/<w14:checked w14:val="1"/g) ?? [])).toHaveLength(
      referral.scanningVolumes.length + referral.examinations.length);
    expect((xml.match(/<w:shd w:fill="071247"/g) ?? [])).toHaveLength(referral.selectedTeeth.length);
    const fontTable = archiveEntry(bytes, 'word/fontTable.xml');
    expect(fontTable).toContain('w:name="Montserrat"');
    expect(fontTable).toContain('w:embedRegular');
    expect(fontTable).toContain('w:embedBold');
    expect(archiveManifest(bytes)).toMatch(/word\/fonts\/font1\.odttf/);
    expect(archiveManifest(bytes)).toMatch(/word\/fonts\/font2\.odttf/);
  });

  it('retains every exam label, tooth mark and optional blank field', async () => {
    const referral = denseReferral();
    referral.patient.phone = '';
    const { bytes } = await renderReferralDocxWithAssets(referral, assets);
    const xml = archiveEntry(bytes, 'word/document.xml');
    for (const { labelRu } of [...VOLUMES, ...EXAMS]) expect(xml).toContain(labelRu);
    expect((xml.match(/<w14:checked w14:val="1"/g) ?? [])).toHaveLength(29);
    expect((xml.match(/<w:shd w:fill="071247"/g) ?? [])).toHaveLength(32);
    expect(xml).toContain('ФИО пациента');
  });

  it('blocks a field that exceeds the printable two-line space', async () => {
    const referral = typicalReferral();
    referral.patient.fullName = 'Ж'.repeat(100);
    await expect(renderReferralDocxWithAssets(referral, assets)).rejects.toMatchObject({
      code: 'overflow', fields: ['patient.fullName'],
    });
  });

  it.skipIf(!soffice)('renders the worst-case populated DOCX as two A5 pages in LibreOffice', async () => {
    const { bytes } = await renderReferralDocxWithAssets(denseReferral(), assets);
    expect(await wordPageCount(bytes)).toBe(2);
  }, 30_000);
});
