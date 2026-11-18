import { describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { EXAMS, VOLUMES } from '../../domain/catalog';
import { DocumentExportError } from '../layout/prepare';
import { renderReferralPdfWithAssets } from './index';
import { denseReferral, testAssets, typicalReferral } from '../../../tests/fixtures';

const assets = testAssets();

async function extractText(bytes: Uint8Array): Promise<string> {
  const task = getDocument({ data: bytes.slice(), useSystemFonts: false });
  const document = await task.promise;
  const pages = await Promise.all([document.getPage(1), document.getPage(2)]);
  const contents = await Promise.all(pages.map((page) => page.getTextContent()));
  const text = contents.flatMap(({ items }) => items.map((item) => 'str' in item ? item.str : '')).join(' ');
  await task.destroy();
  return text;
}

describe('PDF export', () => {
  it('rejects blank or invalid input with field paths', async () => {
    await expect(renderReferralPdfWithAssets({}, assets)).rejects.toMatchObject({
      code: 'invalid_input',
    });
    const invalid = { ...typicalReferral(), examinations: [] };
    await expect(renderReferralPdfWithAssets(invalid, assets)).rejects.toMatchObject({
      code: 'invalid_input', fields: ['examinations'],
    });
  });

  it('keeps a typical referral on two A5 pages and extracts its patient data', async () => {
    const { bytes, fit } = await renderReferralPdfWithAssets(typicalReferral(), assets);
    if (process.env.KOLIBRIX_EVIDENCE_DIR) {
      mkdirSync(process.env.KOLIBRIX_EVIDENCE_DIR, { recursive: true });
      writeFileSync(join(process.env.KOLIBRIX_EVIDENCE_DIR, 'typical.pdf'), bytes);
    }
    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(2);
    expect(document.getPages().map((page) => page.getSize())).toEqual([
      { width: 419, height: 595 }, { width: 419, height: 595 },
    ]);
    expect(fit.overflow).toEqual([]);
    const text = await extractText(bytes);
    for (const value of [
      'Мария Тестовая', 'Клиника Пример', '+7 (701) 444-55-66',
      'xray@kolibrix.kz', 'с 09:00 до 20:00',
      'Улица Наурызбай Батыра, 66, улица Айтеке би, 85, Алматы',
    ]) {
      expect(text).toContain(value);
    }
  });

  it('preserves all catalog labels and selected data in a dense referral', async () => {
    const { bytes } = await renderReferralPdfWithAssets(denseReferral(), assets);
    const text = await extractText(bytes);
    for (const { labelRu } of [...VOLUMES, ...EXAMS]) expect(text).toContain(labelRu);
    expect(text).toContain('Александра Николаевна Тестовая');
  });

  it('blocks overflow instead of truncating a validated name', async () => {
    const referral = typicalReferral();
    referral.patient.fullName = 'Ж'.repeat(100);
    await expect(renderReferralPdfWithAssets(referral, assets)).rejects.toBeInstanceOf(DocumentExportError);
    await expect(renderReferralPdfWithAssets(referral, assets)).rejects.toMatchObject({
      code: 'overflow', fields: ['patient.fullName'],
    });
  });

  it('preserves supported special characters and rejects unsupported glyphs clearly', async () => {
    const referral = typicalReferral();
    referral.patient.fullName = 'Тест №42 — «Ёж»';
    const { bytes } = await renderReferralPdfWithAssets(referral, assets);
    expect(await extractText(bytes)).toContain(referral.patient.fullName);
    referral.patient.fullName = 'Тест 🦷';
    await expect(renderReferralPdfWithAssets(referral, assets)).rejects.toMatchObject({
      code: 'unsupported_character', fields: ['patient.fullName'],
    });
  });
});
