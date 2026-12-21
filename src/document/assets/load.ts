import templateUrl from './referral-template.pdf?url';
import regularUrl from './Montserrat-Regular.ttf?url';
import boldUrl from './Montserrat-Bold.ttf?url';
import logoUrl from './logo.png?url';
import mapNaurizbayUrl from './map-naurizbay.png?url';
import mapManasUrl from './map-manas.png?url';
import markUrl from './mark.png?url';
import { DocumentExportError } from '../layout/prepare';

export interface DocumentAssets {
  readonly template: Uint8Array;
  readonly regular: Uint8Array;
  readonly bold: Uint8Array;
  readonly logo: Uint8Array;
  readonly mapNaurizbay: Uint8Array;
  readonly mapManas: Uint8Array;
  readonly mark: Uint8Array;
}

async function readAsset(url: string): Promise<Uint8Array> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    throw new DocumentExportError('missing_asset', 'Не удалось загрузить ресурсы документа.');
  }
}

export async function loadDocumentAssets(): Promise<DocumentAssets> {
  const [template, regular, bold, logo, mapNaurizbay, mapManas, mark] = await Promise.all([
    readAsset(templateUrl), readAsset(regularUrl), readAsset(boldUrl),
    readAsset(logoUrl), readAsset(mapNaurizbayUrl), readAsset(mapManasUrl), readAsset(markUrl),
  ]);
  return { template, regular, bold, logo, mapNaurizbay, mapManas, mark };
}
