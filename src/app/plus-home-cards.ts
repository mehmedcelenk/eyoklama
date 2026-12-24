import type { AttendanceSymbol } from '../data/models/types';
import type { AskActionCard, AskResult } from '../features/ask/query-engine';
import { escapeHtml } from '../shared/sanitization';

function renderMarkPill(symbol: AttendanceSymbol): string {
  if (symbol === '+') return '<span class="plus-mark is-plus">Var</span>';
  if (symbol === 'i') return '<span class="plus-mark is-excused">İzinli</span>';
  return '<span class="plus-mark is-minus">Yok</span>';
}

function getSymbolLabel(symbol: AttendanceSymbol): string {
  if (symbol === '+') return 'Var';
  if (symbol === 'i') return 'İzinli';
  return 'Yok';
}

function getAttendanceToneClass(counts: { present: number; absent: number; excused: number }): string {
  if (counts.absent > 0) return 'is-tone-absent';
  if (counts.excused > 0 && counts.present === 0) return 'is-tone-excused';
  return 'is-tone-present';
}

function renderDraftStatusFooter(status: 'pending' | 'saved' | 'cancelled', savedText: string): string {
  if (status === 'saved') return `<div class="plus-card-status is-saved">${savedText}</div>`;
  if (status === 'cancelled') return '<div class="plus-card-status muted">İptal edildi</div>';
  return '';
}

export function isBottomDockCard(card: AskActionCard | undefined): boolean {
  if (!card) return false;
  if (card.type === 'attendance-draft' || card.type === 'excused-draft' || card.type === 'group-choice') {
    return card.status === 'pending';
  }
  return false;
}

export function renderBottomDecisionDock(card: AskActionCard, turnIndex: number): string {
  if (card.type === 'group-choice' && card.status === 'pending') {
    const chips = card.groups
      .map(
        (groupName) =>
          `<button type="button" class="btn secondary small plus-pick-chip" data-action="plus-card-pick-group" data-turn-idx="${turnIndex}" data-group="${escapeHtml(groupName)}">${escapeHtml(groupName)}</button>`
      )
      .join('');
    return `<div class="plus-dock-choices">
      <div class="plus-dock-chips">${chips}</div>
      <button type="button" class="btn ghost small plus-dock-close" data-action="plus-card-cancel" data-turn-idx="${turnIndex}" aria-label="Vazgeç" title="Vazgeç">Vazgeç</button>
    </div>`;
  }
  if ((card.type === 'attendance-draft' || card.type === 'excused-draft') && card.status === 'pending') {
    const confirmLabel = card.type === 'attendance-draft' ? 'Kaydet' : 'İzinli Kaydet';
    return `<div class="plus-dock-confirm">
      <button type="button" class="btn secondary small plus-dock-btn" data-action="plus-card-cancel" data-turn-idx="${turnIndex}">Vazgeç</button>
      <button type="button" class="btn small plus-dock-btn" data-action="plus-card-confirm" data-turn-idx="${turnIndex}">${confirmLabel}</button>
    </div>`;
  }
  return '';
}

function renderAttendanceDraftCard(card: Extract<AskActionCard, { type: 'attendance-draft' }>, turnIndex: number): string {
  const visibleRows = card.expanded ? card.allRows : card.previewRows;
  const rowsHtml = visibleRows
    .map((row) => `<tr><td>${escapeHtml(row.name)}</td><td class="plus-sheet-col-mark">${renderMarkPill(row.symbol)}</td></tr>`)
    .join('');

  let expandRowHtml = '';
  if (card.remainingCount > 0) {
    const label = card.expanded
      ? 'Listeyi daralt'
      : `+ ${card.remainingCount} öğrenci daha · Tümü ${getSymbolLabel(card.defaultSymbol)}`;
    expandRowHtml = `<tr class="plus-sheet-more"><td colspan="2"><button type="button" class="plus-sheet-more-btn" data-action="plus-card-expand" data-turn-idx="${turnIndex}">${label}</button></td></tr>`;
  }

  const courseSuffix = card.courseName ? ` · ${escapeHtml(card.courseName)}` : '';
  const toneClass = getAttendanceToneClass(card.counts);
  const statusHtml = renderDraftStatusFooter(card.status, '✓ Yoklama kaydedildi');

  return `<div class="plus-sheet-card ${toneClass}">
    <div class="plus-sheet-head">
      <strong>${escapeHtml(card.groupName)}${courseSuffix}</strong>
      <span class="muted">${escapeHtml(card.displayDate)}</span>
    </div>
    <div class="plus-sheet-stats">
      <span class="plus-mark is-plus">${card.counts.present} Var</span>
      <span class="plus-mark is-minus">${card.counts.absent} Yok</span>
      <span class="plus-mark is-excused">${card.counts.excused} İzinli</span>
    </div>
    <table class="plus-sheet-table" aria-label="Yoklama önizleme">
      <thead><tr><th>Öğrenci</th><th class="plus-sheet-col-mark">Durum</th></tr></thead>
      <tbody>${rowsHtml}${expandRowHtml}</tbody>
    </table>
    ${statusHtml}
  </div>`;
}

function renderExcusedDraftCard(card: Extract<AskActionCard, { type: 'excused-draft' }>): string {
  const duration = card.minutes ? `${card.minutes} dk` : 'Tüm gün';
  const rowsHtml = card.students
    .map(
      (student) =>
        `<tr><td>${escapeHtml(student.fullName)}</td><td class="muted">${escapeHtml(student.groupName)}</td><td class="plus-sheet-col-mark"><span class="plus-mark is-excused">${escapeHtml(duration)}</span></td></tr>`
    )
    .join('');
  const statusHtml = renderDraftStatusFooter(card.status, '✓ İzin kaydedildi');

  return `<div class="plus-sheet-card is-tone-excused">
    <div class="plus-sheet-head">
      <strong>İzin Taslağı</strong>
      <span class="muted">${escapeHtml(card.dates.join(', '))}</span>
    </div>
    <table class="plus-sheet-table" aria-label="İzin önizleme">
      <thead><tr><th>Öğrenci</th><th>Sınıf</th><th class="plus-sheet-col-mark">Süre</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    ${statusHtml}
  </div>`;
}

export function renderPlusActionCard(card: AskActionCard, turnIndex: number): string {
  if (card.type === 'group-choice') {
    return card.status === 'cancelled' ? '<div class="plus-card-status muted">Vazgeçildi</div>' : '';
  }
  if (card.type === 'attendance-draft') return renderAttendanceDraftCard(card, turnIndex);
  if (card.type === 'excused-draft') return renderExcusedDraftCard(card);

  if (card.type === 'export-trigger') {
    const label = card.format === 'whatsapp' ? 'Metni Kopyala' : `${escapeHtml(card.formatLabel)} İndir`;
    return `<div class="plus-action-card">
      <div class="plus-card-actions">
        <button type="button" class="btn small" data-action="plus-card-export" data-turn-idx="${turnIndex}">${label}</button>
      </div>
    </div>`;
  }

  if (card.target === 'manager') {
    return `<div class="plus-action-card">
      <div class="plus-card-actions">
        <button type="button" class="btn small" data-action="plus-card-wa" data-turn-idx="${turnIndex}">İdareciye WhatsApp Aç</button>
      </div>
    </div>`;
  }

  const rowsHtml = card.students
    .map(
      (student, studentIndex) => `<tr>
        <td>${escapeHtml(student.fullName)}</td>
        <td class="plus-sheet-col-mark">
          <button type="button" class="btn secondary small" data-action="plus-card-wa" data-turn-idx="${turnIndex}" data-student-idx="${studentIndex}">WhatsApp Aç</button>
        </td>
      </tr>`
    )
    .join('');

  return `<div class="plus-sheet-card">
    <table class="plus-sheet-table" aria-label="Veli mesaj taslakları">
      <thead><tr><th>Öğrenci</th><th class="plus-sheet-col-mark">İşlem</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>`;
}

export function isTabularReadReport(result: AskResult | undefined): boolean {
  if (!result || result.isChat || result.lines.length === 0) return false;
  return result.lines.every((line) => line.includes(' — '));
}

export function renderReadSheetTable(result: AskResult): string {
  const rowsHtml = result.lines
    .map((line) => {
      const splitIndex = line.indexOf(' — ');
      const name = line.slice(0, splitIndex);
      const detail = line.slice(splitIndex + 3);
      return `<tr><td>${escapeHtml(name)}</td><td class="plus-sheet-col-detail">${escapeHtml(detail)}</td></tr>`;
    })
    .join('');

  const scopeHtml = result.scope ? `<span class="muted">${escapeHtml(result.scope)}</span>` : '';
  return `<div class="plus-sheet-card">
    <div class="plus-sheet-head">
      <strong>${escapeHtml(result.title)}</strong>
      ${scopeHtml}
    </div>
    <table class="plus-sheet-table" aria-label="${escapeHtml(result.title)}">
      <thead><tr><th>Ad</th><th class="plus-sheet-col-detail">Detay</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>`;
}
