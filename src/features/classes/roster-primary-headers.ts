import type { PrimaryHeaderBinding, PrimaryMappedField, SourceMappingConfig } from '../../data/models/types';

const FIELDS: PrimaryMappedField[] = ['studentNoCol', 'firstNameCol', 'lastNameCol', 'labelCol', 'groupCol'];

export function capturePrimaryHeaders(mapping: SourceMappingConfig, grid: string[][], headerRow: number): PrimaryHeaderBinding[] {
  if (!mapping.hasHeaderRow) return [];
  return FIELDS.flatMap((field) => {
    const column = mapping[field];
    if (column === undefined || column < 0 || column >= 52) return [];
    return [{ field, column, header: String(grid[headerRow]?.[column] ?? '').trim() }];
  });
}

/** Only explicitly remapped fields may acquire a new header. Old metadata stays compatible. */
export function validatePrimaryHeaders(mapping: SourceMappingConfig, grid: string[][], headerRow: number): string | null {
  for (const binding of mapping.primaryHeaders || []) {
    if (mapping[binding.field] !== binding.column) continue;
    if (String(grid[headerRow]?.[binding.column] ?? '').trim() !== binding.header) {
      return 'İlk tabloda seçilen bir sütunun başlığı değişmiş. Sütunu yeniden seçin veya kaynak tabloyu düzeltin.';
    }
  }
  return null;
}
