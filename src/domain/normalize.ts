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
  const d = text.replace(/\D/g, '');
  // KZ/RU trunk prefix: 8 (7xx) ... is the same number as +7 7xx ...
  return d.length === 11 && d.startsWith('8') ? `7${d.slice(1)}` : d;
}
