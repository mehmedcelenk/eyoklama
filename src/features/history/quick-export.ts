import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { toast } from '../../shared/toast';
import { copyRecords } from './export-actions';
import { previewTable } from './export-table';

export async function quickExport(format: string, records: AttendanceRecord[], groupId: string, button: HTMLElement, context: FeatureContext) {
  const lists = context.getState().classes.lists;
  if (format === 'blank-pdf') {
    const chosen = lists.filter(list => groupId === 'all' || list.id === groupId);
    const { previewBlankLists } = await import('./pdf-backup');
    return previewBlankLists(chosen, chosen.length === 1 ? chosen[0]!.name : 'Yedek');
  }
  if (!records.length) return toast('Bu seçimde yoklama bulunamadı.');
  if (format === 'whatsapp') return copyRecords(records, context, button);

  const title = 'Genel Çizelge';
  if (format === 'csv' || format === 'word') return previewTable(records, title, context, format);
  if (format === 'day-pdf') {
    const { previewDays } = await import('./pdf-day');
    return previewDays(records, 'Günlük', context);
  }
  if (format === 'class-pdf' || format === 'pdf') {
    const { downloadMasterRangePdf } = await import('./pdf-master');
    await downloadMasterRangePdf(records, title, context, format === 'class-pdf');
  }
}
