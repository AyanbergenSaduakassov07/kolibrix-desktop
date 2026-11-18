export function normalizeText(text: string): string {
  return text.normalize('NFC')
    .replace(/[\t\n\r\f\v]/g, ' ')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim();
}

export function normalizePhone(text: string): string {
  return text.trim();
}

export function phoneDigits(text: string): string {
  return text.replace(/\D/g, '');
}
