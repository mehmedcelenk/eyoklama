import type { AdditionalSourceMapping, SourceSheetTabInfo } from '../../data/index';

export interface ExtraSourceDraft {
  phase: 'ask' | 'tabs' | 'rows' | 'primary-key' | 'additional-key';
  fileId: string;
  fileName: string;
  mimeType: string;
  tabs: SourceSheetTabInfo[];
  tabName: string;
  grid: string[][];
  startRow: number | null;
  endRow: number | null;
  hasHeader: boolean;
  primaryKeyCol: number;
}
export interface ExtraSourceState {
  originalGrid: string[][];
  originalEndCol: number;
  sources: AdditionalSourceMapping[];
  draft: ExtraSourceDraft;
}
