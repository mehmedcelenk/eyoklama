/**
 * Setup Wizard Shared State, Stepper, Step 1, Step 2, Path B & Ready Screen Builders
 * iOS-Inspired Simplicity: Fewer Steps, Zero Technical Jargon, Zero <select> Dropdowns
 * Thin Operator & Reporting Architecture
 */

import type { DriveShareRole, LegacySessionColumnDraft, SourceSheetTabInfo, StudentSortMode } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';
import type { CellCoord } from './range-picker';
import type { SmartColumnDetection } from './smart-column-detect';
import type { ExtraSourceState } from './wizard-extra-source-types';
import type { CandidateRosterItem, ManualGroupDraft, ShareTargetItem } from './wizard-model';

export interface StagedRosterBlock {
  id: string;
  groupName: string;
  items: CandidateRosterItem[];
  groupMode?: 'column' | 'fixed';
  generatedIds?: boolean;
  legacySessions?: Map<string, LegacySessionColumnDraft[]>;
}

export interface SetupWizardState {
  isOpen: boolean;
  path: 'choose' | 'pathA' | 'pathB';
  step: number;
  isBusy: boolean;
  errorMsg: string;
  notebookName: string;
  createdNotebookId: string;
  appendToNotebookId: string;
  existingGroupNames?: string[];
  confirmFinish?: boolean;
  step1Phase: 'intro' | 'name';
  step2Phase: 'intro' | 'name';
  // Path A state
  sourceFileId: string;
  sourceFileName: string;
  sourceMimeType: string;
  tempConvertedSheetId: string;
  sourceTabs: SourceSheetTabInfo[];
  selectedTabName: string;
  previewGrid: string[][];
  extraSources?: ExtraSourceState;
  usedSelectAll: boolean;
  rowPickMode: 'range' | 'single';
  rangeAnchorRow: number | null;
  selectedRows: Set<number>;
  startCell: CellCoord | null;
  endCell: CellCoord | null;
  hasHeaderRow: boolean;
  includeBottomRows: boolean;
  keepSourceLink: boolean;
  showAdvanced: boolean;
  studentNoCol: number;
  nameMode: 'single' | 'split';
  namePickPhase: 'first' | 'last';
  firstNameCol: number;
  lastNameCol: number;
  labelCol: number;
  smartDetected?: SmartColumnDetection | null;
  smartConfirmOpen?: boolean;
  smartAccepted?: boolean;
  groupMode: 'column' | 'fixed';
  groupCol: number;
  fixedGroupName: string;
  currentBlockGroupName: string;
  stagedBlocks: StagedRosterBlock[];
  excludedRowKeys: Set<string>;
  showExcludeList: boolean;
  extrasPhase: 'ask' | 'split' | 'legacy' | 'studentNo';
  extrasExpanded: boolean;
  // Phase 2E: Legacy History Import Config
  importLegacyHistory: boolean;
  legacyHistoryCols: Set<number>;
  legacyPresentTokens: string;
  legacyAbsentTokens: string;
  legacyExcusedTokens: string;
  // Shared preferences
  sortMode: StudentSortMode;
  courseTagsInput: string;
  shares: ShareTargetItem[];
  shareRoleDraft: DriveShareRole;
  readyPhase: 'ask' | 'email' | 'role' | 'confirm' | 'another';
  shareEmailDraft: string;
  // Path B state
  manualGroups: ManualGroupDraft[];
  activeManualGroupId: string;
  manualPasteDraft: string;
}

export function renderStep2ChooseMethodHtml(state?: SetupWizardState): string {
  const isBusy = Boolean(state?.isBusy);
  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrencileri nereden alalım?</h2>
        <p class="muted tiny" style="margin:0">Öğrenci listeni eklemek için sana en kolay gelen yolu seç.</p>
      </div>

      <div class="ios-option-list" style="gap:12px">
        <button
          type="button"
          class="ios-option-card ${isBusy ? 'loading' : ''}"
          data-action="wizard-pick-source-sheet"
          ${isBusy ? 'disabled' : ''}
        >
          <div class="ios-option-copy">
            <span class="onboarding-eyebrow">Hazır Tablo · Yalnızca Okunur</span>
            <strong class="ios-option-title">
              ${isBusy ? 'Tablo Açılıyor…' : 'Google E-Tablo’dan Seç'}
            </strong>
            <span class="ios-option-sub">Google Drive’dan mevcut listeni seç</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>

        <button
          type="button"
          class="ios-option-card"
          data-action="wizard-choose-path"
          data-path="pathB"
          ${isBusy ? 'disabled' : ''}
        >
          <div class="ios-option-copy">
            <span class="onboarding-eyebrow">Hızlı Giriş</span>
            <strong class="ios-option-title">Kendim Yazayım / Yapıştırayım</strong>
            <span class="ios-option-sub">İsimleri alt alta yapıştırarak hemen başla</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;
}

/** Step 3B: Manual Paste */
export function renderStep3BManualHtml(state: SetupWizardState): string {
  const activeGroup =
    state.manualGroups.find((g) => g.id === state.activeManualGroupId) || state.manualGroups[0];

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrencileri alt alta yapıştır</h2>
        <p class="muted tiny" style="margin:0">Her satıra numara ve isim yaz (Örn: 101 Ayşe Yılmaz).</p>
      </div>

      <div class="field">
        <label for="wizManualGroupNameInput">Sınıf / Grup Adı</label>
        <input
          type="text"
          id="wizManualGroupNameInput"
          autocomplete="off"
          value="${escapeHtml(activeGroup?.name || '9-A')}"
          placeholder="Örn: 9-A…"
        />
      </div>

      <div class="field">
        <label for="wizPasteStudentsText">Öğrenci Listesi</label>
        <textarea
          id="wizPasteStudentsText"
          rows="6"
          placeholder="101 Ayşe Yılmaz&#10;102 Ali Kaya&#10;103 Zeynep Demir"
        >${escapeHtml(state.manualPasteDraft)}</textarea>
      </div>

      ${
        activeGroup && activeGroup.students.length > 0
          ? `<div class="notice success tiny">${activeGroup.students.length} öğrenci eklendi.</div>`
          : ''
      }

      <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `;
}

/** Step 5 (Path B): Review pasted students and submit */
export function renderPathBReviewHtml(state: SetupWizardState): string {
  const activeGroup =
    state.manualGroups.find((g) => g.id === state.activeManualGroupId) || state.manualGroups[0];
  const students = activeGroup?.students || [];

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Son kontrol</h2>
        <p class="muted tiny tabular-nums" style="margin:0">
          <strong>${escapeHtml(state.notebookName)}</strong> · ${escapeHtml(activeGroup?.name || '9-A')} (${students.length} öğrenci)
        </p>
      </div>

      <div class="ios-review-list">
        ${students
          .map(
            (s) => `
          <div class="row between share-chip-row">
            <span><strong>${escapeHtml(s.studentNo)}</strong> · ${escapeHtml(s.fullName)}</span>
            <button
              type="button"
              class="btn danger small"
              data-action="wizard-remove-manual-student"
              data-student-id="${escapeHtml(s.id)}"
              aria-label="${escapeHtml(s.fullName)} öğrencisini çıkar"
              title="Listeden Çıkar"
            >
              ✕
            </button>
          </div>
        `
          )
          .join('')}
      </div>

      <button
        type="button"
        class="btn wizard-primary-cta ${state.isBusy ? 'loading' : ''}"
        data-action="wizard-submit-create"
        ${state.isBusy ? 'disabled' : ''}
      >
        ${
          state.isBusy
            ? 'Kaydediliyor…'
            : state.appendToNotebookId
              ? 'Bitir ve Tabloya Ekle'
              : 'Bitir ve Tabloyu Oluştur'
        }
      </button>
    </div>
  `;
}
