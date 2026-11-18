import fontkit from '@pdf-lib/fontkit';
import { Document, Packer, PageBreak, Paragraph } from 'docx';
import { PDFDocument } from 'pdf-lib';
import type { Referral } from '../../domain/schema';
import { loadDocumentAssets, type DocumentAssets } from '../assets/load';
import { assertReferral, DocumentExportError, prepareReferral, type FitReport } from '../layout/prepare';
import { pageOne } from './page1';
import { pageTwo } from './page2';

export interface RenderedDocx {
  readonly bytes: Uint8Array;
  readonly fit: FitReport;
}

export async function renderReferralDocxWithAssets(
  input: unknown, assets: DocumentAssets,
): Promise<RenderedDocx> {
  const referral = assertReferral(input);
  try {
    // Reuse the PDF font metrics so the same values fit both exports.
    const metricPdf = await PDFDocument.create();
    metricPdf.registerFontkit(fontkit);
    const regular = await metricPdf.embedFont(assets.regular, { subset: true });
    const glyphs = fontkit.create(assets.regular);
    const prepared = prepareReferral(
      referral, (value, size) => regular.widthOfTextAtSize(value, size),
      (codePoint) => glyphs.hasGlyphForCodePoint(codePoint),
    );
    const document = new Document({
      fonts: [{ name: 'Montserrat', data: assets.regular as Buffer, bold: assets.bold as Buffer }],
      styles: { default: { document: { run: { font: 'Montserrat', size: 16 } } } },
      sections: [{
      properties: { page: {
        size: { width: 8390, height: 11905 },
        margin: { top: 380, bottom: 380, left: 380, right: 380 },
      } },
      children: [
        ...pageOne(referral, assets),
        new Paragraph({ children: [new PageBreak()] }),
        ...pageTwo(prepared, assets),
      ],
      }],
    });
    return { bytes: new Uint8Array(await Packer.toArrayBuffer(document)), fit: prepared.fit };
  } catch (error) {
    if (error instanceof DocumentExportError) throw error;
    throw new DocumentExportError('render_failed', 'Не удалось создать документ Word.');
  }
}

export async function renderReferralDocx(input: Referral): Promise<RenderedDocx> {
  const referral = assertReferral(input);
  return renderReferralDocxWithAssets(referral, await loadDocumentAssets());
}
