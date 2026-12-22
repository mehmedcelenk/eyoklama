const PLUS_BOOK_NAMES = ['ibkk'];

export function isPlusNotebook(notebookId?: string, notebookName?: string): boolean {
  if (notebookId === 'local-report-sample') return true;
  if (!notebookName) return false;
  const normalized = notebookName
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return PLUS_BOOK_NAMES.some((key) => normalized.includes(key));
}

export function managerNumber(input: string): string {
  const digits = input.replace(/[ ()+-]/g, '');
  const local = digits.replace(/^(0090|90|0)/, '');
  return /^5\d{9}$/.test(local) ? '90' + local : '';
}
