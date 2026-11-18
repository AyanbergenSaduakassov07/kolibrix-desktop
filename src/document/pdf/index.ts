import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, type PDFFont } from 'pdf-lib';
import type { Referral } from '../../domain/schema';
import { loadDocumentAssets, type DocumentAssets } from '../assets/load';
import { assertReferral, DocumentExportError, prepareReferral, type FitReport } from '../layout/prepare';
import { drawSelections } from './page1';
import { drawFields } from './page2';
import { drawSemanticLabels } from './semantic';

export interface RenderedDocument {
  readonly bytes: Uint8Array;
  readonly fit: FitReport;
}

async function embedFonts(pdf: PDFDocument, assets: DocumentAssets): Promise<{
  regular: PDFFont; bold: PDFFont;
}> {
  pdf.registerFontkit(fontkit);
  const [regular, bold] = await Promise.all([
    pdf.embedFont(assets.regular, { subset: true }),
    pdf.embedFont(assets.bold, { subset: true }),
  ]);
  return { regular, bold };
}

export async function renderReferralPdfWithAssets(
  input: unknown, assets: DocumentAssets,
): Promise<RenderedDocument> {
  const referral = assertReferral(input);
  try {
    const pdf = await PDFDocument.load(assets.template);
    const { regular, bold } = await embedFonts(pdf, assets);
    const glyphs = fontkit.create(assets.regular);
    const prepared = prepareReferral(
      referral, (text, size) => regular.widthOfTextAtSize(text, size),
      (codePoint) => glyphs.hasGlyphForCodePoint(codePoint),
    );
    const [page1, page2] = pdf.getPages();
    if (!page1 || !page2 || pdf.getPageCount() !== 2) {
      throw new DocumentExportError('missing_asset', 'Шаблон направления поврежден.');
    }
    drawSemanticLabels(page1, page2, regular);
    drawSelections(page1, referral, bold);
    drawFields(page2, regular, prepared);
    return { bytes: await pdf.save(), fit: prepared.fit };
  } catch (error) {
    if (error instanceof DocumentExportError) throw error;
    throw new DocumentExportError('render_failed', 'Не удалось создать PDF.');
  }
}

export async function renderReferralPdf(input: Referral): Promise<RenderedDocument> {
  const referral = assertReferral(input);
  return renderReferralPdfWithAssets(referral, await loadDocumentAssets());
}
