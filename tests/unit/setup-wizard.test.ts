import { advanceWizardState } from '../../src/features/classes/wizard-advance';
import { createDefaultWizardState } from '../../src/features/classes/wizard-default-state';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  cellCoordToA1,
  extractRangeColumns,
  extractRangeDataRows,
  normalizeCellRange,
  parseA1ToCellCoord,
  renderVisualRangePickerHtml
} from '../../src/features/classes/range-picker';
import {
  autoDetectSheetLayout,
  buildMappedCandidateRoster,
  groupValidatedCandidates,
  parseEmailListInput,
  parsePastedStudentLines,
  sortNotebookStudents,
  validateCandidateRoster
} from '../../src/features/classes/wizard-model';
import { handleWizardGridAction } from '../../src/features/classes/wizard-grid-actions';
import { handlePathAStepActions } from '../../src/features/classes/wizard-step-actions';
import {
  getWizardState,
  renderSetupWizardHtml,
  resetWizardState
} from '../../src/features/classes/setup-wizard';
import { renderClassesView } from '../../src/features/classes/classes-view';
import { renderOnboardingEntryCardsHtml } from '../../src/features/classes/wizard-view';
import { renderPrefGuideModalHtml } from '../../src/shared/pref-guides';
import type { FeatureContext } from '../../src/data/models/types';

describe('Visual Range Picker & A1 Utilities (range-picker.ts)', () => {
  it('converts between 0-based coordinates and A1 notation and normalizes reverse selections', () => {
    expect(cellCoordToA1({ row: 0, col: 0 })).toBe('A1');
    expect(cellCoordToA1({ row: 4, col: 2 })).toBe('C5');
    expect(parseA1ToCellCoord('c5')).toEqual({ row: 4, col: 2 });

    // Selecting bottom-right first and top-left second normalizes cleanly
    const bounds = normalizeCellRange({ row: 10, col: 4 }, { row: 2, col: 1 });
    expect(bounds).toEqual({
      startRow: 2,
      endRow: 10,
      startCol: 1,
      endCol: 4,
      startA1: 'B3',
      endA1: 'E11'
    });
  });

  it('extracts column options and includes bottom rows when includeBottomRows is enabled', () => {
    const messyGrid = [
      ['OKUL LOGOSU', '', '', ''],
      ['', '', '', ''],
      ['Sıra', 'Öğrenci No', 'Ad Soyad', 'Sınıf'],
      ['1', '101', 'Ayşe Yılmaz', '2A'],
      ['2', '102', 'Ali Kaya', '2B'],
      ['3', '103', 'Zeynep Arslan', '2A'] // Bottom row beyond endRow=4
    ];

    const bounds = normalizeCellRange({ row: 2, col: 1 }, { row: 4, col: 3 });
    const cols = extractRangeColumns(messyGrid, bounds, true);
    expect(cols).toEqual([
      { colIndex: 1, letter: 'B', headerLabel: 'B — Öğrenci No', sampleLabel: 'Sütun B (101, 102...)', sampleText: '101, 102…', samples: ['101', '102'] },
      { colIndex: 2, letter: 'C', headerLabel: 'C — Ad Soyad', sampleLabel: 'Sütun C (Ayşe Yılmaz, Ali Kaya...)', sampleText: 'Ayşe Yılmaz, Ali Kaya…', samples: ['Ayşe Yılmaz', 'Ali Kaya'] },
      { colIndex: 3, letter: 'D', headerLabel: 'D — Sınıf', sampleLabel: 'Sütun D (2A, 2B...)', sampleText: '2A, 2B…', samples: ['2A', '2B'] }
    ]);

    const withoutBottom = extractRangeDataRows(messyGrid, bounds, true, false);
    expect(withoutBottom).toHaveLength(2);

    const withBottom = extractRangeDataRows(messyGrid, bounds, true, true);
    expect(withBottom).toHaveLength(3);
    expect(withBottom[2]?.cells[1]).toBe('103');
  });

  it('renders accessible responsive full-row range picker table with guided hints and conditional header toggle', () => {
    const grid = [
      ['No', 'Ad Soyad'],
      ['101', 'Ada Lovelace'],
      ['102', 'Alan Turing'],
      ['103', 'Grace Hopper']
    ];
    const noSelectionHtml = renderVisualRangePickerHtml(grid, null, null, true, false);
    expect(noSelectionHtml).toContain('Aralık Seç');
    expect(noSelectionHtml).toContain('Tek Tek Seç');
    expect(noSelectionHtml).toContain('Tümünü Seç');
    expect(noSelectionHtml).toContain('👇 1. Adım: İlk öğrencinin satırına tıkla');
    expect(noSelectionHtml).not.toContain('İlk satır başlık satırıdır (hariç tut)');

    // Non-contiguous row selection across modes (range + single) extracts & renders exact rows
    const pickedRows = extractRangeDataRows(grid, normalizeCellRange({ row: 0, col: 0 }, { row: 3, col: 1 }), true, false, new Set([0, 1, 3]));
    expect(pickedRows.map((r) => r.cells[0])).toEqual(['101', '103']);
    const singleModeHtml = renderVisualRangePickerHtml(grid, { row: 1, col: 0 }, { row: 3, col: 1 }, false, false, {
      selectedRows: new Set([1, 3]),
      rowPickMode: 'single',
      rangeAnchorRow: null
    });
    expect(singleModeHtml).toContain('✓ 2 satır seçildi');
    expect(singleModeHtml).toContain('ios-segmented-btn active" data-action="wizard-set-row-mode" data-mode="single"');

    const startOnlyHtml = renderVisualRangePickerHtml(grid, { row: 1, col: 0 }, null, false, false);
    expect(startOnlyHtml).toContain('👇 2. Adım: Şimdi son öğrencinin satırına tıkla');
    expect(startOnlyHtml).not.toContain('İlk satır başlık satırıdır (hariç tut)');

    const fullFromRow1Html = renderVisualRangePickerHtml(grid, { row: 0, col: 0 }, { row: 1, col: 1 }, true, true);
    expect(fullFromRow1Html).toContain('role="region"');
    expect(fullFromRow1Html).toContain('✓ 2 satır seçildi (Satır 1 → 2) +');
    expect(fullFromRow1Html).toContain('range-row in-range');
    expect(fullFromRow1Html).toContain('İlk');
    expect(fullFromRow1Html).toContain('Son');
    expect(fullFromRow1Html).toContain('İlk satır başlık satırıdır (hariç tut)');
    expect(fullFromRow1Html).not.toContain('Bitiş satırından sonra yeni eklenen satırları da dahil et');

    const fullMidSheetHtml = renderVisualRangePickerHtml(grid, { row: 1, col: 0 }, { row: 3, col: 1 }, false, false);
    expect(fullMidSheetHtml).toContain('✓ 3 satır seçildi (Satır 2 → 4)');
    expect(fullMidSheetHtml).not.toContain('İlk satır başlık satırıdır (hariç tut)');
  });
});

describe('Setup Wizard Mapping, Exclusion, Validation & Path B Paste Parser (wizard-model.ts)', () => {
  const sampleGrid = [
    ['No', 'Ad', 'Soyad', 'Şube'],
    ['104', 'Zeynep', 'Demir', '2A'],
    ['101', 'Ayşe', 'Yılmaz', '2A'],
    ['101', 'Kopya', 'Numara', '2B'],
    ['', 'TOPLAM ÖĞRENCİ: 3', '', '']
  ];

  it('detects empty and duplicate ÖğrenciNo and passes once invalid rows are excluded (✕)', () => {
    const excluded = new Set<string>();
    const initialCandidates = buildMappedCandidateRoster({
      grid: sampleGrid,
      startCell: { row: 0, col: 0 },
      endCell: { row: 4, col: 3 },
      hasHeaderRow: true,
      includeBottomRows: true,
      studentNoCol: 0,
      firstNameCol: 1,
      lastNameCol: 2,
      groupCol: 3,
      excludedRowKeys: excluded
    });

    const report1 = validateCandidateRoster(initialCandidates);
    expect(report1.isValid).toBe(false);
    expect(report1.emptyStudentNoRowKeys.has('row_5')).toBe(true); // TOPLAM row

    // Exclude the TOPLAM row (#5) -> still fails due to duplicate '101'
    excluded.add('row_5');
    const report2 = validateCandidateRoster(
      buildMappedCandidateRoster({
        grid: sampleGrid,
        startCell: { row: 0, col: 0 },
        endCell: { row: 4, col: 3 },
        hasHeaderRow: true,
        includeBottomRows: true,
        studentNoCol: 0,
        firstNameCol: 1,
        lastNameCol: 2,
        groupCol: 3,
        excludedRowKeys: excluded
      })
    );
    expect(report2.isValid).toBe(false);
    expect(report2.duplicateStudentNos.has('101')).toBe(true);

    // Exclude duplicate row (#4) -> validation succeeds!
    excluded.add('row_4');
    const validCandidates = buildMappedCandidateRoster({
      grid: sampleGrid,
      startCell: { row: 0, col: 0 },
      endCell: { row: 4, col: 3 },
      hasHeaderRow: true,
      includeBottomRows: true,
      studentNoCol: 0,
      firstNameCol: 1,
      lastNameCol: 2,
      groupCol: 3,
      excludedRowKeys: excluded
    });
    const report3 = validateCandidateRoster(validCandidates);
    expect(report3.isValid).toBe(true);
    expect(report3.activeItems).toHaveLength(2);

    // Group and sort alphabetically
    const groupedAlpha = groupValidatedCandidates(report3.activeItems, 'alfabetik');
    expect(groupedAlpha[0]?.students.map((s) => s.fullName)).toEqual(['Ayşe Yılmaz', 'Zeynep Demir']);

    // Sort by studentNo
    const sortedByNo = sortNotebookStudents(groupedAlpha[0]!.students, 'ogrenci_no');
    expect(sortedByNo.map((s) => s.studentNo)).toEqual(['101', '104']);
  });

  it('parses pasted student lines for Path B and assigns sequential numbers when omitted', () => {
    const raw = `
      101 Ayşe Yılmaz
      102 - Ali Kaya
      103\tZeynep Demir
      Numarasız Öğrenci
    `;
    const parsed = parsePastedStudentLines(raw, 500);
    expect(parsed).toEqual([
      { studentNo: '101', fullName: 'Ayşe Yılmaz' },
      { studentNo: '102', fullName: 'Ali Kaya' },
      { studentNo: '103', fullName: 'Zeynep Demir' },
      { studentNo: '500', fullName: 'Numarasız Öğrenci' }
    ]);
  });

  it('autoDetectSheetLayout detects header row, ÖğrenciNo, split or single name, and group columns automatically', () => {
    const layout = autoDetectSheetLayout(sampleGrid);
    expect(layout.hasHeaderRow).toBe(true);
    expect(layout.studentNoCol).toBe(0);
    expect(layout.nameMode).toBe('split');
    expect(layout.firstNameCol).toBe(1);
    expect(layout.lastNameCol).toBe(2);
    expect(layout.groupMode).toBe('column');
    expect(layout.groupCol).toBe(3);
  });

  it('parses comma and newline separated teacher emails cleanly', () => {
    const emails = parseEmailListInput('Ayse@Okul.edu.tr, mehmet@okul.edu.tr\ngecersiz\nayse@okul.edu.tr');
    expect(emails).toEqual(['ayse@okul.edu.tr', 'mehmet@okul.edu.tr']);
  });
});

describe('Onboarding Cards & Setup Wizard Views (wizard-view.ts)', () => {
  beforeEach(() => {
    resetWizardState();
  });

  it('renders explanatory + Yeni Yoklama Oluştur and Bir Tabloya Hoca Olarak Katıl cards', () => {
    const cardsHtml = renderOnboardingEntryCardsHtml();
    expect(cardsHtml).toContain('+ Yeni Yoklama Oluştur');
    expect(cardsHtml).toContain('Sıfırdan yeni bir yoklamalar tablosu oluşturmak veya mevcut öğrenci listenizi yüklemek istiyorsanız');
    expect(cardsHtml).toContain('Bir Tabloya Hoca Olarak Katıl');
    expect(cardsHtml).toContain('Başka bir hocanın sizinle paylaştığı yoklamalar tablosuna katılıp yoklama almak istiyorsanız');
  });

  it('renders single-focus wizard steps (Step 1 -> Step 2 -> Step 3 -> Path B Step 4/5 -> Step 6 Ready) without inline event handlers', () => {
    const wiz = getWizardState();
    wiz.isOpen = true;
    wiz.step = 1;
    const step1IntroHtml = renderSetupWizardHtml(wiz);
    expect(step1IntroHtml).toContain('Anladım, Devam Et');
    expect(step1IntroHtml).not.toContain('id="wizNotebookName"');

    wiz.step1Phase = 'name';
    const step1Html = renderSetupWizardHtml(wiz);
    expect(step1Html).toContain('Yoklamalar tablosuna ne ad verelim?');
    expect(step1Html).toContain('wizMiniSheetTopTitle');
    expect(step1Html).toContain('mini-sheet-topbar glow');
    expect(step1Html).toContain('mini-tab mini-dimmed">Matematik');
    expect(step1Html).toContain('Devam Et');
    expect(step1Html).not.toMatch(/\bon[a-z]+=/i);

    wiz.notebookName = 'İBKK 2026 Bahar';
    wiz.step = 2;
    const step2IntroHtml = renderSetupWizardHtml(wiz);
    expect(step2IntroHtml).toContain('mini-sheet-mockup');
    expect(step2IntroHtml).toContain('tek bir Google E-Tablo dosyan olacak');
    expect(step2IntroHtml).toContain('Anladım, Devam Et');
    expect(step2IntroHtml).not.toContain('id="wizCurrentGroupName"');
    expect(step2IntroHtml).not.toMatch(/\bon[a-z]+=/i);

    wiz.step2Phase = 'name';
    const step2NameHtml = renderSetupWizardHtml(wiz);
    expect(step2NameHtml).toContain('Bu yoklamanın adı ne olsun?');
    expect(step2NameHtml).toContain('glow');
    expect(step2NameHtml).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 3;
    const step3Html = renderSetupWizardHtml(wiz);
    expect(step3Html).toContain('Öğrencileri nereden alalım?');
    expect(step3Html).toContain('Google E-Tablo’dan Seç');
    expect(step3Html).toContain('data-action="wizard-pick-source-sheet"');
    expect(step3Html).toContain('Kendim Yazayım / Yapıştırayım');
    expect(step3Html).not.toContain('<select');
    expect(step3Html).not.toMatch(/\bon[a-z]+=/i);

    wiz.path = 'pathB';
    wiz.step = 4;
    const step4BHtml = renderSetupWizardHtml(wiz);
    expect(step4BHtml).toContain('Öğrencileri alt alta yapıştır');
    expect(step4BHtml).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 6;
    const step6ReadyHtml = renderSetupWizardHtml(wiz);
    expect(step6ReadyHtml).toContain('Tablon hazır!');
    expect(step6ReadyHtml).toContain('Şimdi Hoca Ekle');
    expect(step6ReadyHtml).toContain('Sonra Eklerim, Yoklamaya Başla');
    expect(step6ReadyHtml).not.toMatch(/\bon[a-z]+=/i);
  });

  it('supports optional StudentNo/Group (-1), optional label column, and >25 populated rows in range picker', () => {
    const bigGrid = Array.from({ length: 85 }, (_, r) => [
      r === 0 ? 'Sınıf' : r <= 40 ? '1A' : '1B',
      r === 0 ? 'Ad' : `Ad${r}`,
      r === 0 ? 'Soyad' : `Soyad${r}`
    ]);

    const pickerHtml = renderVisualRangePickerHtml(bigGrid, { row: 0, col: 0 }, { row: 84, col: 2 }, true, false);
    expect(pickerHtml).toContain('✓ 85 satır seçildi (Satır 1 → 85)');
    expect(pickerHtml).not.toContain('A1 → C85');
    expect(pickerHtml).toContain('Temizle');
    expect(pickerHtml).toContain('İlk satır başlık satırıdır (hariç tut)');
    expect(pickerHtml).not.toContain('Bitiş satırından sonra yeni eklenen satırları da dahil et');

    const candidates = buildMappedCandidateRoster({
      grid: bigGrid,
      startCell: { row: 0, col: 0 },
      endCell: { row: 4, col: 2 },
      hasHeaderRow: true,
      includeBottomRows: false,
      studentNoCol: -1,
      firstNameCol: 1,
      lastNameCol: 2,
      labelCol: 0,
      fixedGroupName: 'Sabah Grubu',
      excludedRowKeys: new Set<string>()
    });

    const validation = validateCandidateRoster(candidates);
    expect(validation.isValid).toBe(true);
    expect(validation.emptyStudentNoRowKeys.size).toBe(0);
    expect(candidates).toHaveLength(4);
    expect(candidates[0]?.studentNo).toBe('OGR-2');

    const grouped = groupValidatedCandidates(candidates, 'alfabetik');
    expect(grouped[0]?.name).toBe('Sabah Grubu');
    expect(grouped[0]?.students[0]?.fullName).toContain('[1A]');
  });

  it('renders 14-step tea-brewing Path A wizard screens cleanly (Steps 1–14 + Step 15 5-Phase Ready)', () => {
    const wiz = getWizardState();
    wiz.isOpen = true;
    wiz.step = 1;
    const step1Intro = renderSetupWizardHtml(wiz);
    expect(step1Intro).toContain('Anladım, Devam Et');
    expect(step1Intro).toContain('mini-sheet-mockup');
    expect(step1Intro).not.toContain('id="wizNotebookName"');

    wiz.step1Phase = 'name';
    const step1 = renderSetupWizardHtml(wiz);
    expect(step1).toContain('mini-sheet-topbar glow');
    expect(step1).toContain('İBKK 2026 Bahar');
    expect(step1).not.toMatch(/\bon[a-z]+=/i);

    wiz.notebookName = 'İBKK 2026 Bahar';
    wiz.step = 2;
    const step2Intro = renderSetupWizardHtml(wiz);
    expect(step2Intro).toContain('mini-sheet-mockup');
    expect(step2Intro).toContain('İBKK 2026 Bahar');
    expect(step2Intro).toContain('Yoklama Ekle');
    expect(step2Intro).toContain('Matematik');
    expect(step2Intro).toContain('Kimya');
    expect(step2Intro).not.toContain('Öğrenci Özeti');
    expect(step2Intro).not.toContain('+ Yeni Sekme');
    expect(step2Intro).toContain('Anladım, Devam Et');
    expect(step2Intro).not.toContain('mini-dimmed');
    expect(step2Intro).not.toContain('id="wizCurrentGroupName"');
    expect(step2Intro).not.toMatch(/\bon[a-z]+=/i);

    wiz.step2Phase = 'name';
    const step2Name = renderSetupWizardHtml(wiz);
    expect(step2Name).toContain('mini-dimmed');
    expect(step2Name).toContain('glow');
    expect(step2Name).toContain('Bu yoklamanın adı ne olsun?');
    expect(step2Name).toContain('id="wizCurrentGroupName"');
    expect(step2Name).not.toMatch(/\bon[a-z]+=/i);

    wiz.fixedGroupName = 'EDEBİYAT 1';
    wiz.step = 3;
    const step3 = renderSetupWizardHtml(wiz);
    expect(step3).toContain('Öğrencileri nereden alalım?');
    expect(step3).toContain('data-action="wizard-pick-source-sheet"');
    expect(step3).toContain('Google E-Tablo’dan Seç');
    expect(step3).toContain('Kendim Yazayım / Yapıştırayım');
    expect(step3).toContain('ios-chevron');
    expect(step3).not.toContain('ios-check-circle');
    expect(step3).not.toContain('<select');
    expect(step3).not.toMatch(/\bon[a-z]+=/i);

    wiz.path = 'pathA';
    wiz.sourceTabs = [
      { sheetId: 1, title: 'Sayfa1', rowCount: 100, columnCount: 10 },
      { sheetId: 2, title: 'Hazırlık', rowCount: 100, columnCount: 10 }
    ];
    wiz.selectedTabName = 'Sayfa1';
    wiz.sourceFileName = 'Öğrenci Listesi';
    wiz.previewGrid = [
      ['Şube', 'Ad', 'Soyad', ''],
      ['1A', 'MUHAMMED İSHAK', 'ULUHANLI', ''],
      ['1B', 'CUMA SAMED', 'BOZASLAN', ''],
      ['2A', 'AHMET ENES', 'YILMAZ', '']
    ];
    wiz.startCell = { row: 0, col: 0 };
    wiz.endCell = { row: 3, col: 3 };
    wiz.firstNameCol = 1;
    wiz.lastNameCol = 2;
    wiz.nameMode = 'split';
    wiz.namePickPhase = 'first';
    wiz.studentNoCol = -1;
    wiz.groupMode = 'fixed';
    wiz.groupCol = -1;
    wiz.labelCol = 0;

    wiz.step = 4;
    const step4 = renderSetupWizardHtml(wiz);
    expect(step4).toContain('EDEBİYAT 1');
    expect(step4).toContain('hangi sayfada?');
    expect(step4).toContain('ios-chevron');
    expect(step4).not.toContain('ios-check-circle');
    expect(step4).toContain('Sayfa1');
    expect(step4).not.toContain('<select');
    expect(step4).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 5;
    wiz.startCell = null;
    wiz.endCell = null;
    const step5Empty = renderSetupWizardHtml(wiz);
    expect(step5Empty).toContain('👇 1. Adım: İlk öğrencinin satırına tıkla');
    expect(step5Empty).toContain('data-action="wizard-pick-col-header"');
    expect(step5Empty).toContain('data-action="wizard-pick-row-header"');
    expect(step5Empty).toMatch(/data-action="wizard-next-step"\s+disabled/);

    wiz.startCell = { row: 0, col: 0 };
    wiz.endCell = { row: 3, col: 3 };
    const step5 = renderSetupWizardHtml(wiz);
    expect(step5).toContain('EDEBİYAT 1 öğrencilerini seç');
    expect(step5).not.toContain('id="wizCurrentGroupName"');
    expect(step5).not.toContain('ios-info-note');
    expect(step5).toContain('✓ 4 satır seçildi (Satır 1 → 4)');
    expect(step5).not.toMatch(/data-action="wizard-next-step"\s+disabled/);
    expect(step5).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 6;
    const step6 = renderSetupWizardHtml(wiz);
    expect(step6).toContain('Tablonda ad ve soyad nasıl yazıyor?');
    expect(step6).toContain('mini-sheet-table');
    expect(step6).toContain('Tek Sütunda Birlikte');
    expect(step6).toContain('Ad ve Soyad Ayrı Sütunlarda');
    expect(step6).toContain('ios-chevron');
    expect(step6).not.toContain('ios-check-circle');
    expect(step6).not.toContain('<select');
    expect(step6).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 7;
    const step7First = renderSetupWizardHtml(wiz);
    expect(step7First).toContain('Ad sütununu seç');
    expect(step7First).toContain('sheet-col-card');
    expect(step7First).toContain('Sütun B');
    expect(step7First).toContain('MUHAMMED İSHAK');
    expect(step7First).not.toContain('✓');
    expect(step7First).not.toContain('Sütun D');
    expect(step7First).not.toContain('Boş sütun');
    expect(step7First).not.toContain('<select');
    expect(step7First).not.toMatch(/\bon[a-z]+=/i);

    wiz.namePickPhase = 'last';
    const step7Last = renderSetupWizardHtml(wiz);
    expect(step7Last).toContain('Soyad sütununu seç');
    expect(step7Last).not.toContain('data-col="1"'); // Already picked Sütun B for Ad is hidden
    expect(step7Last).toContain('Sütun C');
    expect(step7Last).toContain('ULUHANLI');
    expect(step7Last).not.toContain('✓');
    expect(step7Last).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 8;
    const step8 = renderSetupWizardHtml(wiz);
    expect(step8).toContain('Öğrenci numarası hangi sütunda?');
    expect(step8).toContain('sheet-col-card');
    expect(step8).not.toContain('data-col="1"'); // Ad hidden
    expect(step8).not.toContain('data-col="2"'); // Soyad hidden
    expect(step8).toContain('Sütun A');
    expect(step8).toContain('Numara yok');
    expect(step8).not.toContain('<select');
    expect(step8).not.toMatch(/\bon[a-z]+=/i);

    wiz.studentNoCol = -1;
    wiz.step = 8.5;
    const step85 = renderSetupWizardHtml(wiz);
    expect(step85).toContain('Öğrencilerin yanında bir bilgi gösterilsin mi?');
    expect(step85).toContain('sheet-col-card');
    expect(step85).not.toContain('data-col="1"'); // Ad hidden
    expect(step85).not.toContain('data-col="2"'); // Soyad hidden
    expect(step85).toContain('Sütun A');
    expect(step85).toContain('Başka Tablodan Bilgi Çek');
    expect(step85).toContain('Gerek yok, atla');
    expect(step85).not.toContain('Sütun D');
    expect(step85).not.toContain('<select');
    expect(step85).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 9;
    const step9 = renderSetupWizardHtml(wiz);
    expect(step9).toContain('EDEBİYAT 1 Yoklaman böyle görünecek');
    expect(step9).toContain('range-grid-table');
    expect(step9).toContain('Öğrenci No');
    expect(step9).toContain('MUHAMMED İSHAK ULUHANLI');
    expect(step9).not.toContain('21.11');
    expect(step9).not.toContain('[1A]');
    expect(step9).toContain('Listeden Kişi Çıkar');
    expect(step9).toContain('Harika, Onayla');
    expect(step9).toContain('← Geri Dönüp Düzenle');
    expect(step9).not.toContain('Listem değişirse güncelleyebileyim');
    expect(step9).not.toMatch(/\bon[a-z]+=/i);

    wiz.showExcludeList = true;
    wiz.excludedRowKeys.add('row_2');
    const step9Open = renderSetupWizardHtml(wiz);
    expect(step9Open).toContain('ios-review-list');
    expect(step9Open).toContain('row-excluded');
    expect(step9Open).toMatch(/>\s*\+\s*<\/button>/);
    expect(step9Open).toContain('Listeden Kişi Çıkar (1)');

    wiz.step = 10;
    const step10 = renderSetupWizardHtml(wiz);
    expect(step10).toContain('Kaynak tablonla bu bağlantı açık kalsın mı?');
    expect(step10).toContain('sınır güvenle belirlenemiyor');
    expect(step10).toContain('Evet, Bağlı Kalsın (Önerilen)');
    expect(step10).toContain('Hayır, Tek Seferlik Olsun');
    expect(step10).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 12;
    const step12 = renderSetupWizardHtml(wiz);
    expect(step12).toContain('Öğrenciler hangi sırayla görünsün?');
    expect(step12).toContain('pref-guide-visual');
    expect(step12).toContain('Tablodaki sıra (Önerilen)');
    expect(step12).toContain('Alfabetik (A–Z)');
    expect(step12).not.toContain('Diğer Ayarlar');
    expect(step12).not.toContain('<select');
    expect(step12).not.toMatch(/\bon[a-z]+=/i);

    wiz.step = 13;
    wiz.extrasPhase = 'ask';
    const step13Ask = renderSetupWizardHtml(wiz);
    expect(step13Ask).toContain('Eski yoklamaları aktarmak ister misin?');
    expect(step13Ask).toContain('Geç, Gerek Yok');
    expect(step13Ask).toContain('Evet, Tek Tek Göster');

    wiz.extrasPhase = 'legacy';
    const step13Legacy = renderSetupWizardHtml(wiz);
    expect(step13Legacy).toContain('Eski yoklama (+ / - / i) sütunlarını içeri aktaralım mı?');

    wiz.extrasPhase = 'studentNo';
    const step13StudentNo = renderSetupWizardHtml(wiz);
    expect(step13StudentNo).toContain('Tablonda Öğrenci No sütunu var mı?');
    expect(step13StudentNo).toContain('Numara yok');

    wiz.step = 14;
    const step14Single = renderSetupWizardHtml(wiz);
    expect(step14Single).toContain('Tabloya bir yoklama daha eklemek ister misin?');
    expect(step14Single).toContain('mini-tab active glow">+ Yeni');
    expect(step14Single).toContain('Evet');
    expect(step14Single).toContain('Hayır');
    expect(step14Single).not.toMatch(/\bon[a-z]+=/i);

    wiz.stagedBlocks = [
      {
        id: 'blk_1',
        groupName: 'M2',
        items: [
          {
            rowKey: 'r99',
            sheetRowNumber: 99,
            studentNo: 'OGR-99',
            fullName: 'Deneme Öğrenci',
            groupName: 'M2',
            excluded: false
          }
        ]
      }
    ];
    wiz.confirmFinish = true;
    const step14Confirm = renderSetupWizardHtml(wiz);
    expect(step14Confirm).toContain('✓ Onayla');
    expect(step14Confirm).toContain('Vazgeç');
    wiz.confirmFinish = false;

    wiz.step = 2;
    const step2Next = renderSetupWizardHtml(wiz);
    expect(step2Next).toContain('Sıradaki yoklamanın adı ne olsun?');

    wiz.step = 15;
    wiz.readyPhase = 'ask';
    const step15Ask = renderSetupWizardHtml(wiz);
    expect(step15Ask).toContain('Tablon hazır!');
    expect(step15Ask).toContain('Şimdi Hoca Ekle');
    expect(step15Ask).toContain('Sonra Eklerim, Yoklamaya Başla');
    expect(step15Ask).not.toContain('wizReadyShareEmail');

    wiz.readyPhase = 'email';
    const step15Email = renderSetupWizardHtml(wiz);
    expect(step15Email).toContain('Hocanın Google e-posta adresini yaz');
    expect(step15Email).toContain('id="wizReadyShareEmail"');

    wiz.shareEmailDraft = 'hoca@gmail.com';
    wiz.readyPhase = 'role';
    const step15Role = renderSetupWizardHtml(wiz);
    expect(step15Role).toContain('hoca@gmail.com bu tabloda ne yapabilsin?');
    expect(step15Role).toContain('Yoklama Alabilir');
    expect(step15Role).toContain('Sadece İzleyebilir &amp; Çıktı Alabilir');
    expect(step15Role).toContain('ios-chevron');
    expect(step15Role).not.toContain('Düzenleyen');
    expect(step15Role).not.toContain('Görüntüleyici');

    wiz.readyPhase = 'confirm';
    const step15Confirm = renderSetupWizardHtml(wiz);
    expect(step15Confirm).toContain('Hocayı Ekle ✓');
    expect(step15Confirm).toContain('hoca@gmail.com');

    wiz.shares = [{ email: 'hoca@gmail.com', role: 'writer' }];
    wiz.readyPhase = 'another';
    const step15Another = renderSetupWizardHtml(wiz);
    expect(step15Another).toContain('Başka bir hoca daha eklemek ister misin?');
    expect(step15Another).toContain('+ Başka Hoca Ekle');
    expect(step15Another).toContain('Tamam, Yoklamaya Başla');
    expect(step15Another).not.toMatch(/\bon[a-z]+=/i);

    const helpSyncModal = renderPrefGuideModalHtml('source-sync');
    expect(helpSyncModal).toContain('pref-help-modal');
    expect(helpSyncModal).toContain('pref-sync-stage');
    expect(helpSyncModal).not.toMatch(/\bon[a-z]+=/i);
    expect(renderPrefGuideModalHtml('bottom-rows')).toContain('pref-bottom-box');
    expect(renderPrefGuideModalHtml('sort-mode')).toContain('pref-sort-stage');
    expect(renderPrefGuideModalHtml('split-groups')).toContain('Ayrı Sekmeler');
    expect(renderPrefGuideModalHtml('legacy-import')).toContain('Eski Sütunlar');
    expect(renderPrefGuideModalHtml('student-no')).toContain('Sabit No');
  });

  it('handles Tümünü Seç exclusion, non-destructive mode switches, col/row picking & smart Step 11 skipping', async () => {
    const wiz = getWizardState();
    wiz.isOpen = true;
    wiz.path = 'pathA';
    wiz.step = 5;
    wiz.fixedGroupName = 'Karma Grup';
    wiz.previewGrid = [
      ['1A', 'Ayşe', 'Yılmaz'],
      ['1A', 'Ali', 'Kaya'],
      ['1B', 'Veli', 'Demir'],
      ['1B', 'Can', 'Ak']
    ];
    const mockContext: FeatureContext = {
      getState: () => ({
        session: { isAuthenticated: true, displayName: 'T', email: 't@t.com', accessToken: 'tok', currentTab: 'classes' },
        classes: { lists: [], isLoading: false },
        history: { records: [], groupingMode: 'day', groupIndex: {}, sessionDetailsCache: {}, showArchived: false }
      }),
      setState: () => {},
      navigate: () => {},
      refresh: async () => {},
      updateTopBar: () => {}
    };
    const noopSync = () => {};

    // Bug fix: Select all switches to single mode so tapping row 2 immediately excludes row 2
    await handleWizardGridAction('wizard-select-all-range', {}, wiz, noopSync, mockContext);
    expect(wiz.usedSelectAll).toBe(true);
    expect(wiz.rowPickMode).toBe('single');
    expect(Array.from(wiz.selectedRows)).toEqual([0, 1, 2, 3]);

    await handleWizardGridAction('wizard-pick-cell', { row: '2', col: '1' }, wiz, noopSync, mockContext);
    expect(wiz.selectedRows.has(2)).toBe(false);
    expect(wiz.selectedRows.size).toBe(3);

    // Switching back to range mode preserves existing selections & picks additional range
    await handleWizardGridAction('wizard-set-row-mode', { mode: 'range' }, wiz, noopSync, mockContext);
    expect(wiz.selectedRows.size).toBe(3);

    // Row header & column header toggle whole row / column cleanly
    await handleWizardGridAction('wizard-pick-row-header', { row: '2' }, wiz, noopSync, mockContext);
    expect(wiz.selectedRows.has(2)).toBe(true);
    await handleWizardGridAction('wizard-pick-col-header', { col: '1' }, wiz, noopSync, mockContext);
    expect(wiz.selectedRows.size).toBe(0);

    // Smart Step 11 skip when Tek Seferlik OR usedSelectAll
    wiz.step = 10;
    wiz.usedSelectAll = false;
    await handlePathAStepActions('wizard-pick-source-link', { val: 'false' }, document.createElement('button'), wiz, noopSync, mockContext);
    expect(wiz.step).toBe(12);

    wiz.step = 10;
    wiz.usedSelectAll = true;
    wiz.studentNoCol = 0;
    await handlePathAStepActions('wizard-pick-source-link', { val: 'true' }, document.createElement('button'), wiz, noopSync, mockContext);
    expect(wiz.step).toBe(12);

    wiz.step = 10;
    wiz.usedSelectAll = false;
    await handlePathAStepActions('wizard-pick-source-link', { val: 'true' }, document.createElement('button'), wiz, noopSync, mockContext);
    expect(wiz.step).toBe(12);
    expect(wiz.includeBottomRows).toBe(false);
  });

  it('preserves range-grid-wrapper scroll position across row-selection re-renders in renderClassesView', () => {
    document.body.innerHTML = '<div id="classesPage"></div>';
    const wiz = getWizardState();
    wiz.isOpen = true;
    wiz.path = 'pathA';
    wiz.step = 5;
    wiz.selectedTabName = 'Sayfa1';
    wiz.previewGrid = Array.from({ length: 120 }, (_, i) => [`Satır ${i + 1}`, `Öğrenci ${i + 1}`]);

    const mockContext: FeatureContext = {
      getState: () => ({
        session: { isAuthenticated: true, displayName: 'T', email: 't@t.com', accessToken: 'tok', currentTab: 'classes' },
        classes: { lists: [], isLoading: false },
        history: { records: [], groupingMode: 'day', groupIndex: {}, sessionDetailsCache: {}, showArchived: false }
      }),
      setState: () => {},
      navigate: () => {},
      refresh: async () => {},
      updateTopBar: () => {}
    };

    renderClassesView(mockContext);
    const firstGrid = document.querySelector('.range-grid-wrapper') as HTMLElement;
    expect(firstGrid).not.toBeNull();
    firstGrid.scrollTop = 420;
    firstGrid.scrollLeft = 36;

    wiz.startCell = { row: 80, col: 0 };
    renderClassesView(mockContext);
    const secondGrid = document.querySelector('.range-grid-wrapper') as HTMLElement;
    expect(secondGrid.scrollTop).toBe(420);
    expect(secondGrid.scrollLeft).toBe(36);
  });
});

describe('Source mapping safety', () => {
  it('rejects mappings that cannot reproduce the approved rows', async () => {
    const { validateSourceMappingForCreation } = await import('../../src/features/classes/wizard-source-safety');
    resetWizardState();
    const wiz = getWizardState();
    wiz.path = 'pathA';
    wiz.keepSourceLink = true;
    wiz.startCell = { row: 1, col: 0 };
    wiz.endCell = { row: 3, col: 2 };
    wiz.selectedRows = new Set([1, 2, 3]);
    expect(validateSourceMappingForCreation(wiz)).toContain('öğrenci numarası');
    wiz.studentNoCol = 0;
    expect(validateSourceMappingForCreation(wiz)).toBeNull();
    wiz.selectedRows.delete(2);
    expect(validateSourceMappingForCreation(wiz)).toContain('Kesintisiz');
    wiz.selectedRows.add(2);
    wiz.excludedRowKeys.add('row_3');
    expect(validateSourceMappingForCreation(wiz)).toContain('Çıkarılan öğrenciler');
    wiz.keepSourceLink = false;
    expect(validateSourceMappingForCreation(wiz)).toBeNull();
    wiz.importLegacyHistory = true;
    wiz.studentNoCol = -1;
    expect(validateSourceMappingForCreation(wiz)).toContain('Eski yoklamaları');
    resetWizardState();
  });
});

describe('Linked source display names', () => {
  it('preserves selected labels while rebuilding names and supports older mappings', async () => {
    const { mapSourceStudent } = await import('../../src/features/classes/roster-source-map');
    const mapping = { sourceFileId: 'source', tabName: 'Öğrenciler', startCell: 'A1', endCell: 'D3', includeBottomRows: false, hasHeaderRow: true, studentNoCol: 0, firstNameCol: 1, lastNameCol: 2, labelCol: 3, fixedGroupName: '9-A' };
    expect(mapSourceStudent({ 0: '101', 1: 'Ayşe', 2: 'Yılmaz', 3: '10-B' }, mapping)).toEqual({ studentNo: '101', fullName: 'Ayşe Yılmaz [10-B]', groupName: '9-A' });
    expect(mapSourceStudent({ 0: '102', 3: '10-B' }, mapping).fullName).toBe('Öğrenci 102 [10-B]');
    expect(mapSourceStudent({ 0: '101', 1: 'Ayşe' }, { ...mapping, labelCol: undefined }).fullName).toBe('Ayşe');
  });
});

describe('Wizard numeric ordering', () => {
  it('offers the existing student-number preference and orders numbers numerically', async () => {
    resetWizardState();
    const wiz = getWizardState();
    wiz.path = 'pathA';
    wiz.step = 12;
    expect(renderSetupWizardHtml(wiz)).not.toContain('data-sort="ogrenci_no"');
    wiz.studentNoCol = 0;
    expect(renderSetupWizardHtml(wiz)).toContain('data-sort="ogrenci_no"');
    const context = { refresh: async () => {} } as unknown as FeatureContext;
    await handlePathAStepActions('wizard-pick-sort-next', { sort: 'ogrenci_no' }, document.createElement('button'), wiz, () => {}, context);
    expect(wiz.sortMode).toBe('ogrenci_no');
    const items = ['10', '2', '1'].map((studentNo) => ({ studentNo, fullName: 'Öğrenci', status: 'aktif' as const }));
    expect(sortNotebookStudents(items, wiz.sortMode).map((student) => student.studentNo)).toEqual(['1', '2', '10']);
    resetWizardState();
  });
});


describe('Student preview validation', () => {
  it('keeps the wizard on the preview until duplicate numbers are resolved', () => {
    const state = createDefaultWizardState();
    state.path = 'pathA';
    state.step = 9;
    const rows = [
      { rowKey: 'row_2', sheetRowNumber: 2, studentNo: '101', fullName: 'Ada', groupName: 'A', excluded: false },
      { rowKey: 'row_3', sheetRowNumber: 3, studentNo: '101', fullName: 'Ali', groupName: 'A', excluded: false }
    ];
    advanceWizardState(state, () => {}, () => rows);
    expect(state.step).toBe(9);
    expect(state.errorMsg).toContain('Tekrarlanan');
    rows[1]!.excluded = true;
    advanceWizardState(state, () => {}, () => rows);
    expect(state.step).toBe(10);
    expect(state.errorMsg).toBe('');
  });
});
