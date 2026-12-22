import { triggerBrowserDownload } from './export-data';
import { ensurePdfMake } from '../../shared/pdf-loader';

let current: File | undefined;

export function closeReportPreview(): void {
  current = undefined;
  if (typeof document !== 'undefined') {
    document.querySelector<HTMLDialogElement>('.report-preview')?.close();
  }
}

export function previewFile(file: File, content: DocumentFragment | HTMLElement) {
  document.querySelector<HTMLDialogElement>('.report-preview')?.close();
  current = file;
  const dialog = document.createElement('dialog');
  dialog.className = 'quote-dialog report-preview';
  dialog.setAttribute('aria-labelledby', 'previewTitle');
  dialog.innerHTML = `
    <div class="quote-dialog-head">
      <h2 class="quote-dialog-title" id="previewTitle"></h2>
      <form method="dialog"><button class="quote-dialog-close" aria-label="Kapat">×</button></form>
    </div>
    <div class="report-body" tabindex="0"></div>
    <div class="report-buttons">
      <button class="btn secondary" data-action="preview-share">Paylaş</button>
      <button class="btn" data-action="preview-download">İndir</button>
    </div>
    <small role="status" hidden></small>`;
  const extension = file.name.split('.').at(-1)?.toUpperCase();
  dialog.querySelector('h2')!.textContent = (extension === 'DOC' ? 'Word' : extension) + ' önizlemesi';
  dialog.querySelector('.report-body')!.append(content);
  if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
    dialog.querySelector('[data-action="preview-share"]')?.remove();
  }
  dialog.addEventListener('close', () => {
    if (current === file) current = undefined;
    dialog.remove();
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
}

export async function handlePreviewAction(button: HTMLElement) {
  if (!current) return;
  if (button.dataset.action === 'preview-download') {
    triggerBrowserDownload(current, current.name);
    return;
  }
  try {
    await navigator.share({ files: [current] });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return;
    const status = button.closest('dialog')!.querySelector('small')!;
    status.hidden = false;
    status.textContent = 'Paylaşılamadı. Dosyayı indirip paylaşabilirsiniz.';
  }
}

// Read the existing pdfMake content before layout mutates it. A scrollable table
// also works on phones without an embedded PDF viewer.
export interface PdfBlock {
  [key: string]: unknown;
  text?: string;
  svg?: string;
  columns?: PdfBlock[];
  stack?: PdfBlock[];
  table?: { body: PdfBlock[][]; headerRows: number; [key: string]: unknown };
  colSpan?: number;
  rowSpan?: number;
}

function cellText(cell: PdfBlock) {
  if (!cell.svg) return cell.text || '';
  const svg = new DOMParser().parseFromString(cell.svg, 'image/svg+xml');
  return svg.querySelector('text')?.textContent || '';
}

function readTable(source: NonNullable<PdfBlock['table']>) {
  const table = document.createElement('table');
  const head = table.createTHead();
  const body = table.createTBody();
  source.body.forEach((cells, index) => {
    const row = (index < source.headerRows ? head : body).insertRow();
    for (const item of cells) {
      if (item.text === undefined && !item.svg) continue;
      const cell = row.insertCell();
      cell.textContent = cellText(item);
      cell.colSpan = item.colSpan || 1;
      cell.rowSpan = item.rowSpan || 1;
    }
  });
  return table;
}

function readBlocks(blocks: PdfBlock[]) {
  const content = document.createDocumentFragment();
  for (const block of blocks) {
    if (block.columns) content.append(readBlocks(block.columns));
    if (block.stack) content.append(readBlocks(block.stack));
    if (block.table) content.append(readTable(block.table));
    if (!block.text) continue;
    const line = document.createElement('p');
    line.textContent = block.text;
    content.append(line);
  }
  return content;
}

export async function previewPdf(doc: { content: PdfBlock[]; [key: string]: unknown }, name: string) {
  const engine = await ensurePdfMake();
  const content = readBlocks(doc.content);
  const pdf = engine.createPdf(doc);
  const blob = await new Promise<Blob>(resolve => pdf.getBlob(resolve));
  previewFile(new File([blob], name, { type: 'application/pdf' }), content);
}
