import { escapeHtml } from '../../shared/sanitization';
import { previewFile } from './preview';

export function previewWord(table: HTMLTableElement, title: string, name: string) {
  const content = document.createElement('div');
  const heading = document.createElement('h3');
  heading.textContent = title;
  const legend = document.createElement('p');
  legend.textContent = 'Basım ' + new Date().toLocaleDateString('tr-TR') + ' · + Var, - Yok, i İzinli';
  content.append(heading, legend, table);
  const html = `<html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
    <style>body{font:11px Calibri,Arial}table{border-collapse:collapse}td{border:1px solid #ccc;padding:5px;text-align:center}
    td:first-child{text-align:left}thead{background:#eee;font-weight:bold}</style>
    </head><body>${content.innerHTML}</body></html>`;
  previewFile(new File(['\uFEFF', html], name + '.doc', { type: 'application/msword' }), content);
}
