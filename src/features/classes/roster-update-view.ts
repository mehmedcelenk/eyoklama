/**
 * Controlled Roster Update HTML View Builder
 * Renders Diff Preview checkboxes, `Sütun Değiştir / Ekle`, and `Tek Seferlik Öğrenci Ekle`.
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import {
  type FeatureContext,
  type RosterDiffItem,
  type RosterDiffSummary,
  type SourceMappingConfig,
  columnIndexToLetter
} from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';

export interface RosterUpdateViewState {
  isOpen: boolean;
  mode: 'diff' | 'edit-columns' | 'one-time-add';
  isBusy: boolean;
  errorMsg: string;
  diffItems: RosterDiffItem[];
  diffSummary?: RosterDiffSummary | null;
  selectedDiffIds: Set<string>;
  allowBulkLossOverride: boolean;
  mappingDraft: SourceMappingConfig | null;
  mappingValidated?: boolean;
}

export function formatDiffRowLabel(item: RosterDiffItem): string {
  switch (item.type) {
    case 'added':
      return `+ Yeni öğrenci: ${item.studentNo} · ${item.fullName} (${item.groupName})`;
    case 'reactivated':
      return `♻️ Yeniden aktif: ${item.studentNo} · ${item.fullName} (${item.groupName} — pasif satır tekrar aktifleştirilir)`;
    case 'renamed':
      return `✎ İsim değişti: ${item.studentNo} · ${item.oldFullName || ''} → ${item.fullName} (${item.groupName})`;
    case 'transferred':
      return `↪ Grup değişti: ${item.studentNo} · ${item.fullName} (${item.oldGroupName || '?'} [pasif] → ${item.groupName} [aktif])`;
    case 'missing_in_source':
      return `? Kaynakta bulunamıyor: ${item.studentNo} · ${item.fullName} (${item.groupName}) — pasife al (eski yoklamalar silinmez)`;
  }
}

function renderSummaryPreviewHtml(updateState: RosterUpdateViewState): string {
  const s = updateState.diffSummary;
  if (!s) return '';

  const lines: string[] = [`${s.totalStudents} öğrenci bulundu`];
  if (s.addedCount !== null && s.addedCount > 0) lines.push(`${s.addedCount} yeni öğrenci`);
  if (s.transferredCount !== null && s.transferredCount > 0) lines.push(`${s.transferredCount} sınıf değişikliği`);
  if (s.renamedCount !== null && s.renamedCount > 0) lines.push(`${s.renamedCount} isim değişikliği`);
  if (s.reactivatedCount !== null && s.reactivatedCount > 0) lines.push(`${s.reactivatedCount} yeniden aktif öğrenci`);
  if (s.missingInSourceCount !== null && s.missingInSourceCount > 0) lines.push(`${s.missingInSourceCount} kaynakta bulunmayan öğrenci`);
  if (s.missingStudentNoCount > 0) {
    const rowHint = s.missingStudentNoRows.length
      ? ` (Satır: ${s.missingStudentNoRows.slice(0, 5).join(', ')})`
      : '';
    lines.push(`${s.missingStudentNoCount} eksik öğrenci numarası${rowHint}`);
  }
  if (s.duplicateStudentNoCount > 0) {
    lines.push(`${s.duplicateStudentNoCount} tekrarlanan öğrenci numarası`);
  }

  const hasError = Boolean(updateState.errorMsg);
  const fixActionsHtml = hasError
    ? `
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <button type="button" class="btn small" data-action="roster-fix-issue" ${updateState.isBusy ? 'disabled' : ''}>
          Sorunu Düzelt
        </button>
        <button type="button" class="btn secondary small" data-action="roster-rescan-source" ${updateState.isBusy ? 'disabled' : ''}>
          Kaynağı Yeniden Kontrol Et
        </button>
      </div>
    `
    : '';

  return `
    <div class="card stack" style="gap:8px" role="status">
      <strong>Listeniz kontrol edildi.</strong>
      <ul style="margin:0;padding-left:18px">
        ${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
      </ul>
      <p class="muted tiny" style="margin:0">Henüz hiçbir kayıt değiştirilmedi.</p>
      ${fixActionsHtml}
    </div>
  `;
}

export function renderRosterUpdateModalHtml(
  updateState: RosterUpdateViewState,
  context: FeatureContext
): string {
  const groups = context.getState().classes.groups || [];
  const mapping = updateState.mappingDraft;
  const colOptions = [
    ...Array.from({ length: 52 }, (_, c) => ({ index: c, label: `İlk tablo · Sütun ${columnIndexToLetter(c)}` })),
    ...(mapping?.additionalSources || []).flatMap((source) => Array.from({ length: 52 }, (_, c) => ({
      index: source.outputStartCol + c, label: `${source.sourceFileName} · Sütun ${columnIndexToLetter(c)}`
    })))
  ];

  let bodyHtml = '';

  if (updateState.mode === 'one-time-add') {
    bodyHtml = `
      <fieldset class="wizard-fieldset">
        <legend>Tek Seferlik Öğrenci Ekle (Kaynak Sheet’e Dokunmadan)</legend>
        <div class="row" style="gap:8px">
          <div class="field" style="width:140px">
            <label for="oneTimeStuNo">Öğrenci No <span aria-hidden="true">*</span></label>
            <input type="text" id="oneTimeStuNo" placeholder="Örn: 148" autocorrect="off" />
          </div>
          <div class="field" style="flex:1">
            <label for="oneTimeStuName">Ad Soyad <span aria-hidden="true">*</span></label>
            <input type="text" id="oneTimeStuName" placeholder="Örn: Zeynep Arslan" />
          </div>
          <div class="field" style="width:150px">
            <label for="oneTimeStuGroup">Yoklama Grubu <span aria-hidden="true">*</span></label>
            <input type="text" id="oneTimeStuGroup" list="oneTimeGroupList" value="${escapeHtml(groups[0]?.name || '9-A')}" />
            <datalist id="oneTimeGroupList">
              ${groups.map((g) => `<option value="${escapeHtml(g.name)}"></option>`).join('')}
            </datalist>
          </div>
        </div>
        <button type="button" class="btn small" data-action="roster-submit-one-time" style="align-self:flex-start">
          Deftere Öğrenciyi Ekle
        </button>
      </fieldset>
    `;
  } else if (updateState.mode === 'edit-columns' && mapping) {
    const renderColSelect = (selected?: number, allowEmpty = false) =>
      (allowEmpty
        ? `<option value="-1" ${selected === undefined || selected < 0 ? 'selected' : ''}>— Seçilmedi —</option>`
        : '') +
      colOptions
        .map((c) => `<option value="${c.index}" ${c.index === selected ? 'selected' : ''}>${escapeHtml(c.label)}</option>`)
        .join('');

    bodyHtml = `
      <fieldset class="wizard-fieldset">
        <legend>Sütun Değiştir / Sütun Ekle (${escapeHtml(mapping.tabName)})</legend>
        <div class="row" style="gap:10px">
          <div class="field" style="flex:1">
            <label for="remapStuNoCol">Öğrenci No Sütunu</label>
            <select id="remapStuNoCol">${renderColSelect(mapping.studentNoCol)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapFirstCol">Ad / Ad Soyad Sütunu</label>
            <select id="remapFirstCol">${renderColSelect(mapping.firstNameCol)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapLastCol">Soyad Sütunu (Ek Sütun)</label>
            <select id="remapLastCol">${renderColSelect(mapping.lastNameCol, true)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapGroupCol">Sınıf / Grup Sütunu</label>
            <select id="remapGroupCol">${renderColSelect(mapping.groupCol, true)}</select>
          </div>
        </div>
        <button type="button" class="btn small" data-action="roster-save-column-remap" ${updateState.isBusy ? 'disabled' : ''} style="align-self:flex-start">
          Eşleştirmeyi Kaydet ve Farkları Yeniden Tara
        </button>
      </fieldset>
    `;
  } else {
    const summaryHtml = renderSummaryPreviewHtml(updateState);
    const itemsHtml = updateState.errorMsg ? '' : updateState.diffItems.length
      ? `
        <div class="stack" style="gap:8px">
          <div class="row between">
            <strong role="status">${updateState.diffItems.length} değişiklik bulundu</strong>
            <div class="row" style="gap:6px">
              <button type="button" class="btn secondary small" data-action="roster-select-all-diffs">
                Tümünü Seç
              </button>
              <button
                type="button"
                class="btn small ${updateState.isBusy ? 'loading' : ''}"
                data-action="roster-apply-selected-diffs"
                ${updateState.isBusy ? 'disabled' : ''}
              >
                Seçilenleri Uygula (${updateState.selectedDiffIds.size})
              </button>
            </div>
          </div>
          <div class="stack" style="gap:6px;max-height:300px;overflow:auto">
            ${updateState.diffItems
              .map((item) => {
                const checked = updateState.selectedDiffIds.has(item.id);
                return `
                  <div class="checkbox-row share-chip-row">
                    <input
                      type="checkbox"
                      id="diffChk-${escapeHtml(item.id)}"
                      data-action="roster-toggle-diff-item"
                      data-diff-id="${escapeHtml(item.id)}"
                      ${checked ? 'checked' : ''}
                    />
                    <label for="diffChk-${escapeHtml(item.id)}">${escapeHtml(formatDiffRowLabel(item))}</label>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : `<div class="notice success" role="status">Öğrenci listesi güncel.</div>`;
    bodyHtml = `${summaryHtml}${itemsHtml}`;
  }

  return `
    <section class="card stack wizard-shell" aria-labelledby="rosterUpdateTitle">
      <div class="row between">
        <div>
          <h3 id="rosterUpdateTitle" style="margin:0">Kontrollü Öğrenci Listesi Güncelleme</h3>
          <p class="muted tiny" style="margin:2px 0 0">Otomatik sessiz değişiklik yapılmaz; yalnızca onayladığınız satırlar güncellenir.</p>
        </div>
        <button type="button" class="btn secondary small" data-action="roster-close-modal" ${updateState.isBusy ? 'disabled' : ''}>Kapat</button>
      </div>

      <div class="row" style="gap:6px">
        <button type="button" class="btn ${updateState.mode === 'diff' ? '' : 'secondary'} small" data-action="roster-switch-mode" ${updateState.isBusy ? 'disabled' : ''} data-mode="diff">
          Fark Önizlemesi
        </button>
        <button type="button" class="btn ${updateState.mode === 'edit-columns' ? '' : 'secondary'} small" data-action="roster-switch-mode" ${updateState.isBusy ? 'disabled' : ''} data-mode="edit-columns">
          Sütun Değiştir
        </button>
        <button type="button" class="btn ${updateState.mode === 'edit-columns' ? '' : 'secondary'} small" data-action="roster-switch-mode" ${updateState.isBusy ? 'disabled' : ''} data-mode="edit-columns">
          Sütun Ekle
        </button>
        <button type="button" class="btn ${updateState.mode === 'one-time-add' ? '' : 'secondary'} small" data-action="roster-switch-mode" ${updateState.isBusy ? 'disabled' : ''} data-mode="one-time-add">
          Tek Seferlik Öğrenci Ekle
        </button>
      </div>

      ${updateState.errorMsg ? `<div class="notice error" role="alert">${escapeHtml(updateState.errorMsg)}</div>` : ''}
      ${updateState.isBusy ? '<p class="muted tiny">Kaynak Google Sheet taranıyor...</p>' : bodyHtml}
    </section>
  `;
}
