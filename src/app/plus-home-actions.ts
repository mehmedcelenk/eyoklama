import type { AttendanceSymbol, FeatureContext } from '../data/models/types';
import type { AskActionCard } from '../features/ask/query-engine';
import {
  getTakeAttendanceState,
  openTakeAttendanceForGroup,
  resetTakeAttendanceState,
  submitTakeAttendance
} from '../features/classes/take-attendance';
import { managerSummary } from '../features/classes/quick-attendance';
import { saveLeave } from '../features/history/leave-records';
import { quickExport } from '../features/history/quick-export';
import { buildParentNotifyMessage, normalizeTrWaPhone } from '../features/history/parent-notify-format';
import { copyText } from '../features/history/copy';
import { managerNumber } from '../shared/plus';
import { escapeHtml } from '../shared/sanitization';
import { toast } from '../shared/toast';

function markPill(symbol: AttendanceSymbol): string {
  if (symbol === '+') return '<span class="plus-mark is-plus">Var</span>';
  if (symbol === 'i') return '<span class="plus-mark is-excused">İzinli</span>';
  return '<span class="plus-mark is-minus">Yok</span>';
}

function defaultLabel(symbol: AttendanceSymbol): string {
  return symbol === '+' ? 'Var' : symbol === 'i' ? 'İzinli' : 'Yok';
}

export function isBottomDockCard(card: AskActionCard | undefined): boolean {
  if (!card) return false;
  if (card.type === 'attendance-draft' || card.type === 'excused-draft' || card.type === 'group-choice') {
    return card.status === 'pending';
  }
  return false;
}

export function renderBottomDecisionDock(card: AskActionCard, turnIdx: number): string {
  if (card.type === 'group-choice' && card.status === 'pending') {
    const chips = card.groups
      .map(
        (g) =>
          `<button type="button" class="btn secondary small plus-pick-chip" data-action="plus-card-pick-group" data-turn-idx="${turnIdx}" data-group="${escapeHtml(g)}">${escapeHtml(g)}</button>`
      )
      .join('');
    return `<div class="plus-dock-choices">
      <div class="plus-dock-chips">${chips}</div>
      <button type="button" class="btn ghost small plus-dock-close" data-action="plus-card-cancel" data-turn-idx="${turnIdx}" aria-label="Vazgeç" title="Vazgeç">Vazgeç</button>
    </div>`;
  }
  if ((card.type === 'attendance-draft' || card.type === 'excused-draft') && card.status === 'pending') {
    const label = card.type === 'attendance-draft' ? 'Kaydet' : 'İzinli Kaydet';
    return `<div class="plus-dock-confirm">
      <button type="button" class="btn secondary small plus-dock-btn" data-action="plus-card-cancel" data-turn-idx="${turnIdx}">Vazgeç</button>
      <button type="button" class="btn small plus-dock-btn" data-action="plus-card-confirm" data-turn-idx="${turnIdx}">${label}</button>
    </div>`;
  }
  return '';
}

export function renderPlusActionCard(card: AskActionCard, turnIdx: number): string {
  if (card.type === 'group-choice') {
    return card.status === 'cancelled' ? '<div class="plus-card-status muted">Vazgeçildi</div>' : '';
  }

  if (card.type === 'attendance-draft') {
    const visibleRows = card.expanded ? card.allRows : card.previewRows;
    const rows = visibleRows
      .map(
        (r) => `<tr><td>${escapeHtml(r.name)}</td><td class="plus-sheet-col-mark">${markPill(r.symbol)}</td></tr>`
      )
      .join('');
    const moreLabel = card.expanded
      ? 'Listeyi daralt'
      : `+ ${card.remainingCount} öğrenci daha · Tümü ${defaultLabel(card.defaultSymbol)}`;
    const moreRow = card.remainingCount
      ? `<tr class="plus-sheet-more"><td colspan="2"><button type="button" class="plus-sheet-more-btn" data-action="plus-card-expand" data-turn-idx="${turnIdx}">${moreLabel}</button></td></tr>`
      : '';
    const statusHtml =
      card.status === 'saved'
        ? '<div class="plus-card-status is-saved">✓ Yoklama kaydedildi</div>'
        : card.status === 'cancelled'
          ? '<div class="plus-card-status muted">İptal edildi</div>'
          : '';
    const toneClass = card.counts.absent > 0
      ? 'is-tone-absent'
      : card.counts.excused > 0 && card.counts.present === 0
        ? 'is-tone-excused'
        : 'is-tone-present';
    return `<div class="plus-sheet-card ${toneClass}">
      <div class="plus-sheet-head">
        <strong>${escapeHtml(card.groupName)}${card.courseName ? ` · ${escapeHtml(card.courseName)}` : ''}</strong>
        <span class="muted">${escapeHtml(card.displayDate)}</span>
      </div>
      <div class="plus-sheet-stats">
        <span class="plus-mark is-plus">${card.counts.present} Var</span>
        <span class="plus-mark is-minus">${card.counts.absent} Yok</span>
        <span class="plus-mark is-excused">${card.counts.excused} İzinli</span>
      </div>
      <table class="plus-sheet-table" aria-label="Yoklama önizleme">
        <thead><tr><th>Öğrenci</th><th class="plus-sheet-col-mark">Durum</th></tr></thead>
        <tbody>${rows}${moreRow}</tbody>
      </table>
      ${statusHtml}
    </div>`;
  }

  if (card.type === 'excused-draft') {
    const duration = card.minutes ? `${card.minutes} dk` : 'Tüm gün';
    const rows = card.students
      .map(
        (s) =>
          `<tr><td>${escapeHtml(s.fullName)}</td><td class="muted">${escapeHtml(s.groupName)}</td><td class="plus-sheet-col-mark"><span class="plus-mark is-excused">${escapeHtml(duration)}</span></td></tr>`
      )
      .join('');
    const statusHtml =
      card.status === 'saved'
        ? '<div class="plus-card-status is-saved">✓ İzin kaydedildi</div>'
        : card.status === 'cancelled'
          ? '<div class="plus-card-status muted">İptal edildi</div>'
          : '';
    return `<div class="plus-sheet-card is-tone-excused">
      <div class="plus-sheet-head">
        <strong>İzin Taslağı</strong>
        <span class="muted">${escapeHtml(card.dates.join(', '))}</span>
      </div>
      <table class="plus-sheet-table" aria-label="İzin önizleme">
        <thead><tr><th>Öğrenci</th><th>Sınıf</th><th class="plus-sheet-col-mark">Süre</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      ${statusHtml}
    </div>`;
  }

  if (card.type === 'export-trigger') {
    const label = card.format === 'whatsapp' ? 'Metni Kopyala' : `${escapeHtml(card.formatLabel)} İndir`;
    return `<div class="plus-action-card">
      <div class="plus-card-actions">
        <button type="button" class="btn small" data-action="plus-card-export" data-turn-idx="${turnIdx}">${label}</button>
      </div>
    </div>`;
  }

  if (card.target === 'manager') {
    return `<div class="plus-action-card">
      <div class="plus-card-actions">
        <button type="button" class="btn small" data-action="plus-card-wa" data-turn-idx="${turnIdx}">İdareciye WhatsApp Aç</button>
      </div>
    </div>`;
  }

  const rows = card.students
    .map(
      (s, i) => `<tr>
        <td>${escapeHtml(s.fullName)}</td>
        <td class="plus-sheet-col-mark">
          <button type="button" class="btn secondary small" data-action="plus-card-wa" data-turn-idx="${turnIdx}" data-student-idx="${i}">WhatsApp Aç</button>
        </td>
      </tr>`
    )
    .join('');
  return `<div class="plus-sheet-card">
    <table class="plus-sheet-table" aria-label="Veli mesaj taslakları">
      <thead><tr><th>Öğrenci</th><th class="plus-sheet-col-mark">İşlem</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

export async function handlePlusCardAction(
  action: string,
  el: HTMLElement,
  card: AskActionCard,
  context: FeatureContext,
  rerender: () => void,
  submitFollowUp: (text: string) => Promise<void>
): Promise<void> {
  if (action === 'plus-card-expand' && card.type === 'attendance-draft') {
    card.expanded = !card.expanded;
    rerender();
    return;
  }

  if (action === 'plus-card-pick-group' && card.type === 'group-choice') {
    const picked = el.dataset.group?.trim();
    if (!picked) return;
    card.status = 'picked';
    rerender();
    await submitFollowUp(picked);
    return;
  }

  if (
    action === 'plus-card-cancel' &&
    (card.type === 'attendance-draft' || card.type === 'excused-draft' || card.type === 'group-choice')
  ) {
    card.status = 'cancelled';
    rerender();
    return;
  }

  const state = context.getState();
  const activeNb = (state.classes.notebooks || []).find((n) => n.fileId === state.classes.activeNotebookId);

  if (action === 'plus-card-confirm' && card.type === 'attendance-draft') {
    if (card.status !== 'pending') return;
    if (!activeNb?.canEdit) {
      toast('Bu defterde yoklama kaydetme yetkin yok.', 'err');
      return;
    }
    const group = (state.classes.groups || []).find((g) => g.yoklamaId === card.yoklamaId);
    if (!group) {
      toast('Sınıf bulunamadı.', 'err');
      return;
    }
    el.setAttribute('disabled', '');
    el.textContent = 'Kaydediliyor…';
    openTakeAttendanceForGroup(group, new Date(), activeNb.meta);
    const draft = getTakeAttendanceState();
    draft.isOpen = false;
    draft.courseName = card.courseName;
    draft.dateTimeLocal = card.dateTimeLocal;
    draft.marksByStudentNo = { ...card.marks };
    try {
      const ok = await submitTakeAttendance(context, false);
      if (ok) {
        card.status = 'saved';
        toast('Yoklama kaydedildi', 'ok');
      } else {
        el.removeAttribute('disabled');
        el.textContent = 'Kaydet';
      }
    } finally {
      resetTakeAttendanceState();
      rerender();
    }
    return;
  }

  if (action === 'plus-card-confirm' && card.type === 'excused-draft') {
    if (card.status !== 'pending') return;
    if (!activeNb?.canEdit) {
      toast('Bu defterde izin kaydetme yetkin yok.', 'err');
      return;
    }
    el.setAttribute('disabled', '');
    el.textContent = 'Kaydediliyor…';
    try {
      await saveLeave(context, card.students, card.dates, card.minutes);
      card.status = 'saved';
      toast('İzin kaydedildi', 'ok');
    } catch {
      toast('İzin kaydedilemedi.', 'err');
    } finally {
      rerender();
    }
    return;
  }

  if (action === 'plus-card-export' && card.type === 'export-trigger') {
    const idSet = new Set(card.recordIds);
    const matched = state.history.records.filter((r) => idSet.has(r.id));
    await quickExport(card.format, matched, card.groupId, el, context);
    return;
  }

  if (action === 'plus-card-wa' && card.type === 'notify-trigger') {
    const idSet = new Set(card.recordIds);
    const matched = state.history.records.filter((r) => idSet.has(r.id));
    if (card.target === 'manager') {
      const text = matched.map((r) => managerSummary(r)).join('\n\n');
      const phone = managerNumber(activeNb?.meta?.managerPhone || '');
      if (phone) {
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
      } else {
        await copyText(el, text);
        toast('İdareci numarası kayıtlı değil — özet panoya kopyalandı.');
      }
      return;
    }
    const student = card.students[Number(el.dataset.studentIdx)];
    if (!student) return;
    const message = buildParentNotifyMessage({
      fullName: student.fullName,
      studentNo: student.studentNo,
      period: card.period,
      style: 'absent-details',
      records: matched
    });
    const rawPhone = activeNb?.meta?.parentPhones?.[student.studentNo] || '';
    const waPhone = normalizeTrWaPhone(rawPhone);
    if (waPhone) {
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    } else {
      await copyText(el, message);
      toast('Veli telefonu kayıtlı değil — mesaj panoya kopyalandı.');
    }
  }
}
