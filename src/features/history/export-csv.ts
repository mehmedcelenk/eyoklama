function csvCell(text: string) {
  // Keep user-supplied names and headers from being interpreted as formulas.
  const value = text.length > 1 && /^\s*[=+@-]/.test(text) ? "'" + text : text;
  return '"' + value.replaceAll('"', '""') + '"';
}

export function csvFile(rows: string[][], name: string) {
  const csv = rows.map(row => row.map(csvCell).join(';')).join('\r\n');
  return new File(['\uFEFF', csv], name + '.csv', { type: 'text/csv' });
}
