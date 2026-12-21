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

/**
 * Digits for a WhatsApp number. Kazakhstan/Russia: a leading 8 (trunk prefix) means 7,
 * and a bare 10-digit national number (7xx xxx xx xx; not 9xx, which is Lebanon/Maldives etc.) gets the country code 7.
 */
export function phoneDigits(text: string): string {
  const d = text.replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('8')) return `7${d.slice(1)}`;
  if (d.length === 10 && d.startsWith('7')) return `7${d}`;
  return d;
}
