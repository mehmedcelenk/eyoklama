/**
 * Read-Only Absence Summary View (`Devamsızlık Özeti`)
 * Ranks students by total absences (`-`) and excused (`i`) across recorded sessions.
 */

import type { AttendanceRecord } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';

export function renderAbsencesSummaryHtml(records: AttendanceRecord[]): string {
  const counts = new Map<string, { name: string; group: string; absent: number; excused: number }>();
  for (const rec of records) {
    for (const e of rec.entries || []) {
      if (e.status !== 'absent' && e.status !== 'excused') continue;
      const key = `${rec.listId}::${e.studentId || `${e.firstName} ${e.lastName}`}`;
      const cur = counts.get(key) || {
        name: `${e.firstName} ${e.lastName}`.trim(),
        group: rec.listName,
        absent: 0,
        excused: 0
      };
      if (e.status === 'absent') cur.absent++;
      else cur.excused++;
      counts.set(key, cur);
    }
  }

  const ranked = [...counts.values()]
    .sort((a, b) => b.absent - a.absent || b.excused - a.excused)
    .slice(0, 40);

  return `
    <div class="stack wizard-focus-stage" style="gap:14px">
      <h2 class="wizard-hero-question" style="margin:0">En Çok Devamsızlık Yapanlar</h2>
      <div class="ios-settings-group">
        ${
          ranked.length
            ? ranked
                .map(
                  (r) => `
          <div class="ios-settings-row" style="gap:10px">
            <div class="ios-settings-copy">
              <span class="ios-settings-title">${escapeHtml(r.name)}</span>
              <span class="ios-settings-sub">${escapeHtml(r.group)}</span>
            </div>
            <span class="tiny" style="font-weight:750;color:${r.absent >= 3 ? 'var(--red)' : 'var(--muted)'}">
              ${r.absent} yok${r.excused ? ` · ${r.excused} izinli` : ''}
            </span>
          </div>`
                )
                .join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Henüz devamsızlık kaydı yok.</span></div>'
        }
      </div>
    </div>
  `;
}
