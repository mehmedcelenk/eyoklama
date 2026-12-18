import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { previewTable } from './export-table';

export function downloadAttendanceCsv(records: AttendanceRecord[], title: string, context: FeatureContext) {
  return previewTable(records, title, context, 'csv');
}

export function downloadAttendanceWord(records: AttendanceRecord[], title: string, context: FeatureContext) {
  return previewTable(records, title, context, 'word');
}
