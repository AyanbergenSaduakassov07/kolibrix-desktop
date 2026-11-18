import type { Referral } from "../domain";

/** Render the exact PDF the export would write to one canvas per page. */
export async function renderPreview(referral: Referral, width: number): Promise<HTMLCanvasElement[]> {
  const [{ renderReferralPdf }, pdfjs, worker] = await Promise.all([
    import("../document/pdf"),
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const { bytes } = await renderReferralPdf(referral);
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const doc = await task.promise;
  const ratio = window.devicePixelRatio || 1;
  const out: HTMLCanvasElement[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const scale = (width * ratio) / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.style.width = "100%";
    await page.render({ canvas, viewport }).promise;
    out.push(canvas);
  }
  await task.destroy();
  return out;
}
