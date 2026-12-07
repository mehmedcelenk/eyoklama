import type { SourceMappingConfig } from '../../data/models/types';

/** Reconstruct exactly the same display name used when a linked list is created. */
export function mapSourceStudent(cells: Record<number, string>, mapping: SourceMappingConfig) {
  const studentNo = (cells[mapping.studentNoCol] || '').trim();
  const first = (cells[mapping.firstNameCol] || '').trim();
  const last = mapping.lastNameCol !== undefined && mapping.lastNameCol >= 0
    ? (cells[mapping.lastNameCol] || '').trim() : '';
  const baseName = (last ? `${first} ${last}`.trim() : first) || `Öğrenci ${studentNo}`;
  const label = mapping.labelCol !== undefined && mapping.labelCol >= 0
    ? (cells[mapping.labelCol] || '').trim() : '';
  const groupName = (mapping.groupCol !== undefined && mapping.groupCol >= 0
    ? (cells[mapping.groupCol] || '').trim() : '') || mapping.fixedGroupName || 'Genel Grup';
  return { studentNo, fullName: label ? `${baseName} [${label}]` : baseName, groupName };
}
