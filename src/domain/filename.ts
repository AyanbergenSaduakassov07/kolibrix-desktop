export function defaultFileName(kind: 'pdf' | 'docx', date: Date): string {
  const day = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
  const time = `${String(date.getHours()).padStart(2, '0')}${String(date.getMinutes()).padStart(2, '0')}`;
  return `Направление_${day}_${time}.${kind}`;
}
