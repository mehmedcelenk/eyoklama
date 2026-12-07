import { getSourceSheetTabs, readSheetGridRange, withReadableSourceSheet, type SourceMappingConfig } from '../../data/index';
import { formatSourceMatchProblems, mergeSourceGrid, SOURCE_COLUMN_WIDTH } from './source-grid-merge';

/** Rebuild virtual columns from saved read-only sources before computing a roster diff. */
export async function readAdditionalSourceColumns(
  token: string, primaryGrid: string[][], mapping: SourceMappingConfig, startRow: number, endRow: number
): Promise<string[][]> {
  let grid = primaryGrid;
  const primaryRows = Array.from({ length: Math.max(0, endRow - startRow + 1) }, (_, i) => startRow + i)
    .filter((row) => !(mapping.hasHeaderRow && row === startRow));
  for (const [index, source] of (mapping.additionalSources || []).entries()) {
    if (!source.sourceFileId || !source.tabName || !Number.isInteger(source.startRow) || !Number.isInteger(source.endRow) ||
      source.startRow < 0 || source.endRow < source.startRow || source.endRow >= 2000 ||
      !Number.isInteger(source.primaryKeyCol) || source.primaryKeyCol < 0 || source.primaryKeyCol >= source.outputStartCol ||
      !Number.isInteger(source.additionalKeyCol) || source.additionalKeyCol < 0 || source.additionalKeyCol >= SOURCE_COLUMN_WIDTH ||
      source.outputStartCol !== SOURCE_COLUMN_WIDTH * (index + 1)) {
      throw new Error('Ek tablo eşleştirmesi eksik veya geçersiz. Güncelleme durduruldu.');
    }
    if (source.primaryKeyHeader && String(grid[startRow]?.[source.primaryKeyCol] ?? '').trim() !== source.primaryKeyHeader) {
      throw new Error('İlk tablodaki ortak bilgi sütununun başlığı değişmiş. Güncelleme durduruldu.');
    }
    const additional = await withReadableSourceSheet(token, source.sourceFileId, source.sourceMimeType, async (id) => {
      const tabs = await getSourceSheetTabs(token, id);
      if (!tabs.some((t) => t.title === source.tabName)) throw new Error(`Ek tabloda "${source.tabName}" sayfası bulunamadı.`);
      return readSheetGridRange(token, id, source.tabName, 'A1:AZ2000');
    });
    const width = Math.max(0, ...additional.map((row) => row.length));
    const mapped = [mapping.studentNoCol, mapping.firstNameCol, mapping.lastNameCol, mapping.labelCol, mapping.groupCol]
      .filter((col): col is number => col !== undefined && col >= source.outputStartCol && col < source.outputStartCol + SOURCE_COLUMN_WIDTH)
      .map((col) => col - source.outputStartCol);
    if ([source.additionalKeyCol, ...mapped].some((col) => col >= width)) {
      throw new Error(`Ek tablodaki gerekli bir sütun bulunamadı (${source.sourceFileName}). Güncelleme durduruldu.`);
    }
    if (source.columnHeaders?.some((header, col) => header && String(additional[source.startRow]?.[col] ?? '').trim() !== header)) {
      throw new Error(`Ek tablonun sütun başlıkları değişmiş (${source.sourceFileName}). Güncelleme durduruldu.`);
    }
    const merged = mergeSourceGrid(grid, primaryRows, additional, source, mapping.hasHeaderRow ? startRow : undefined);
    if (merged.problems.length) throw new Error(formatSourceMatchProblems(merged.problems));
    if (!('grid' in merged)) throw new Error('Ek tablo eşleştirilemedi.');
    grid = merged.grid;
  }
  return grid;
}
