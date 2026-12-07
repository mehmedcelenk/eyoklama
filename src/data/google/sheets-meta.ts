import type { NotebookMeta } from '../models/types';
import { META_TAB_TITLE, SHEETS_API_BASE } from './sheets-matrix';

/** Write only app metadata; never rewrite attendance or roster cells. */
export async function writeNotebookMetadata(token: string, spreadsheetId: string, meta: NotebookMeta): Promise<void> {
  const range = `'${META_TAB_TITLE}'!A1:B2`;
  const url = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`);
  url.searchParams.set('valueInputOption', 'RAW');
  const response = await fetch(url.toString(), {
    method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ range, majorDimension: 'ROWS', values: [['key', 'value'], ['meta_json', JSON.stringify(meta)]] })
  });
  if (!response.ok) throw new Error('Kaynak eşleştirmesi kaydedilemedi. Lütfen tekrar deneyin.');
}
