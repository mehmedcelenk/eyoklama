import { escapeHtml } from '../../shared/sanitization';
import { columnIndexToLetter } from '../../data/google/sheets-matrix';
import type { SetupWizardState } from './wizard-manual-view';
import type { ExtraSourceState } from './wizard-extra-source-types';
import { SOURCE_COLUMN_WIDTH } from './source-grid-merge';
import { ensureExtraSourceState, selectedPrimaryRows } from './wizard-extra-source-state';

function keyCards(grid: string[][], rows: number[], action: string, name: string, extra?: ExtraSourceState): string {
  const limit = SOURCE_COLUMN_WIDTH * (1 + (extra?.sources.length || 0));
  const cols = Math.min(limit, Math.max(0, ...rows.map((r) => grid[r]?.length || 0)));
  const cards = Array.from({ length: cols }, (_, col) => {
    const samples = [...new Set(rows.map((r) => String(grid[r]?.[col] ?? '').trim()).filter(Boolean))].slice(0, 3);
    if (!samples.length) return '';
    const source = extra?.sources.find((item) => col >= item.outputStartCol && col < item.outputStartCol + SOURCE_COLUMN_WIDTH);
    const sourceName = source?.sourceFileName || name;
    const sourceCol = source ? col - source.outputStartCol : col;
    return `<button type="button" class="ios-option-card" data-action="${action}" data-col="${col}"><span class="ios-option-copy"><strong class="ios-option-title">${escapeHtml(sourceName)} · Sütun ${columnIndexToLetter(sourceCol)}</strong><span class="ios-option-sub">${escapeHtml(samples.join(' · '))}</span></span><span class="ios-chevron" aria-hidden="true">›</span></button>`;
  }).join('');
  return cards || '<p class="notice">Seçili satırlarda dolu sütun bulunamadı.</p>';
}

export function renderExtraSourceHtml(wiz: SetupWizardState): string {
  const extra = ensureExtraSourceState(wiz);
  const draft = extra.draft;
  if (draft.phase === 'ask') {
    const selected = extra.sources.map((s) => `<li>${escapeHtml(s.sourceFileName)} · ${escapeHtml(s.tabName)}</li>`).join('');
    const hasSameFileTabs = wiz.sourceTabs.some(
      (t) => t.title !== wiz.selectedTabName && !extra.sources.some((s) => s.sourceFileId === wiz.sourceFileId && s.tabName === t.title)
    );
    return `<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Öğrencilerin başka bir sayfa veya tabloda bilgisi var mı?</h2>
      <p class="muted tiny">Varsa sayfa veya tablo ekle. Aynı öğrencileri iki kaynakta da bulunan, değişmeyen ve benzersiz bir bilgiyle eşleştireceğiz.</p>
      ${selected ? `<ul>${selected}</ul>` : ''}
      ${hasSameFileTabs ? `<button type="button" class="btn wizard-primary-cta" data-action="wizard-extra-same-file" ${wiz.isBusy ? 'disabled' : ''}>Bu Dosyadan Başka Sayfa Seç</button>` : ''}
      <button type="button" class="btn ${hasSameFileTabs ? 'secondary' : ''} wizard-primary-cta" data-action="wizard-extra-pick" ${wiz.isBusy ? 'disabled' : ''}>${selected ? 'Başka Tablo Ekle' : 'Başka Tablo Seç'}</button>
      <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extra-done" ${wiz.isBusy ? 'disabled' : ''}>${selected ? 'Devam Et' : 'Hayır, Devam Et'}</button></div>`;
  }
  if (draft.phase === 'tabs') return `<div class="stack wizard-focus-stage"><span class="muted tiny">${escapeHtml(draft.fileName)}</span><h2 id="wizTitle" class="wizard-hero-question">Bilgiler hangi sayfada?</h2><div class="ios-option-list">${draft.tabs.map((t) => `<button type="button" class="ios-option-card" data-action="wizard-extra-tab" data-tab-title="${escapeHtml(t.title)}" ${wiz.isBusy ? 'disabled' : ''}><strong>${escapeHtml(t.title)}</strong><span class="ios-chevron" aria-hidden="true">›</span></button>`).join('')}</div></div>`;
  if (draft.phase === 'rows') {
    const visibleRows = draft.grid.slice(0, 500);
    const columnCount = Math.min(SOURCE_COLUMN_WIDTH, Math.max(1, ...visibleRows.map((row) => row.length)));
    const headers = Array.from({ length: columnCount }, (_, col) => `<th scope="col">${columnIndexToLetter(col)}</th>`).join('');
    const rows = visibleRows.map((row, i) => {
      const selected = draft.startRow !== null && (draft.endRow === null ? i === draft.startRow : i >= Math.min(draft.startRow, draft.endRow) && i <= Math.max(draft.startRow, draft.endRow));
      const cells = Array.from({ length: columnCount }, (_, col) => `<td>${escapeHtml(String(row[col] ?? '') || '·')}</td>`).join('');
      return `<tr class="range-row ${selected ? 'in-range' : ''}"><th scope="row" class="row-num-col"><button type="button" class="btn secondary small" data-action="wizard-extra-row" data-row="${i}" aria-pressed="${selected}">${i + 1}</button></th>${cells}</tr>`;
    }).join('');
    const status = draft.startRow === null ? 'Önce ilk satırı seç.' : draft.endRow === null ? 'Şimdi son satırı seç.' : `Satır ${Math.min(draft.startRow, draft.endRow) + 1} → ${Math.max(draft.startRow, draft.endRow) + 1}`;
    return `<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Ek tablodaki öğrenci satırlarını seç</h2><p class="muted tiny">İlk ve son satırın numarasına dokun. Tabloda aşağı ve yana kaydırabilirsin. İlk 500 satır gösterilir.</p><div class="range-guide-bar" role="status">${status}</div><div tabindex="0" role="region" aria-label="Ek tablo satırları" class="table-wrapper range-grid-wrapper"><table class="range-grid-table"><thead><tr><th scope="col">Satır</th>${headers}</tr></thead><tbody>${rows}</tbody></table></div>
      ${draft.endRow !== null ? `<button type="button" class="btn secondary" data-action="wizard-extra-header" aria-pressed="${draft.hasHeader}">İlk satır başlık: ${draft.hasHeader ? 'Evet' : 'Hayır'}</button>` : ''}
      <button type="button" class="btn wizard-primary-cta" data-action="wizard-extra-rows-next" ${draft.endRow === null ? 'disabled' : ''}>Devam Et</button></div>`;
  }
  const primary = draft.phase === 'primary-key';
  const first = draft.startRow ?? 0;
  const last = draft.endRow ?? first;
  const rows = primary
    ? selectedPrimaryRows(wiz)
    : Array.from({ length: Math.abs(last - first) + 1 }, (_, i) => Math.min(first, last) + i).filter((r) => !(draft.hasHeader && r === Math.min(first, last)));
  const name = primary ? wiz.sourceFileName : draft.fileName;
  return `<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">${primary ? (extra.sources.length ? 'Seçtiğin tablolardaki ortak bilgiyi seç' : 'İlk tablodaki ortak bilgiyi seç') : 'Ek tablodaki aynı bilgiyi seç'}</h2><p class="muted tiny">Her öğrencide benzersiz, iki tabloda birebir aynı ve değişmeyen bir bilgi seç. İsim veya satır sırası seçme; değişmeyen bir öğrenci kodu gibi bir bilgi kullan.</p><div class="ios-option-list scrollable">${keyCards(primary ? wiz.previewGrid : draft.grid, rows, primary ? 'wizard-extra-primary-key' : 'wizard-extra-additional-key', name, primary ? extra : undefined)}</div></div>`;
}
