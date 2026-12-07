import type { SetupWizardState } from './wizard-manual-view';

/** Reject mappings that cannot reproduce the approved roster on a later update. */
export function validateSourceMappingForCreation(wiz: SetupWizardState): string | null {
  if (wiz.path !== 'pathA') return null;
  if (wiz.importLegacyHistory && wiz.studentNoCol < 0) {
    return 'Eski yoklamaları aktarmak için öğrenci numarası sütununu seçin.';
  }
  if (!wiz.keepSourceLink) return null;
  if (wiz.appendToNotebookId) return 'Mevcut tabloya eklenen yoklama için kaynak bağlantısı saklanamıyor. Geri dönüp tek seferlik aktarımı seçin.';
  if (wiz.studentNoCol < 0) {
    return 'Listeyi sonradan güvenle güncellemek için öğrenci numarası sütunu seçin. Numara yoksa geri dönüp bağlantıyı kapatın.';
  }
  if (wiz.stagedBlocks.length) {
    return 'Birden fazla yoklamanın kaynak bağlantısı henüz ayrı ayrı saklanamıyor. Geri dönüp bağlantıyı kapatın veya yoklamaları ayrı oluşturun.';
  }
  if (wiz.excludedRowKeys.size) {
    return 'Çıkarılan öğrenciler kaynak bağlantısında hatırlanamıyor. Geri dönüp bağlantıyı kapatın veya seçim aralığını değiştirin.';
  }
  if (wiz.startCell && wiz.endCell && wiz.selectedRows.size) {
    const count = Math.abs(wiz.endCell.row - wiz.startCell.row) + 1;
    if (wiz.selectedRows.size !== count) {
      return 'Ayrı ayrı seçilen satırlar kaynak bağlantısında hatırlanamıyor. Kesintisiz bir aralık seçin veya bağlantıyı kapatın.';
    }
  }
  return null;
}
