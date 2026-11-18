import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { renderReferralDocxWithAssets } from './index';
import { denseReferral, testAssets, typicalReferral } from '../../../tests/fixtures';

// Runs only in CI where LibreOffice is installed (LIBREOFFICE=1). Stand-in for Word: DOCX must stay at 2 pages.
describe.skipIf(!process.env.LIBREOFFICE)('DOCX layout in LibreOffice', () => {
  const assets = testAssets();
  for (const [name, referral] of [['typical', typicalReferral()], ['dense', denseReferral()]] as const) {
    it(`${name} referral converts to exactly 2 pages`, async () => {
      const dir = mkdtempSync(join(tmpdir(), 'kx-'));
      const docx = join(dir, `${name}.docx`);
      writeFileSync(docx, (await renderReferralDocxWithAssets(referral, assets)).bytes);
      execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', dir, docx], { timeout: 120_000 });
      const pdf = await PDFDocument.load(new Uint8Array(readFileSync(join(dir, `${name}.pdf`))));
      expect(pdf.getPageCount()).toBe(2);
    }, 150_000);
  }
});
