/**
 * Read-Only Absence Summary View (`Devamsızlık Özeti`)
 * Ranks students by total absences (`-`) and excused (`i`), and surfaces
 * deterministic absence patterns (streaks, weekday habits, high recent ratio).
 */

import type { AttendanceRecord } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';
import { analyzeStudentAbsences, type StudentAbsenceSummary } from './absence-patterns';

function renderPatternRow(s: StudentAbsenceSummary): string {
  const primary = s.patterns[0];
  const color = primary?.type === 'streak' ? 'var(--red)' : 'var(--amber)';
  const labels = s.patterns.slice(0, 2).map((p) => escapeHtml(p.label)).join(' · ');
  return `
    <div class="ios-settings-row" style="gap:10px;align-items:flex-start">
      <div class="ios-settings-copy" style="gap:3px">
        <span class="ios-settings-title">${escapeHtml(s.name)}</span>
        <span class="ios-settings-sub">${escapeHtml(s.group)}</span>
        <span class="tiny" style="color:${color};font-weight:650">${labels}</span>
      </div>
      <span class="tiny" style="font-weight:750;color:${color};white-space:nowrap">
        ${s.absent} yok
      </span>
    </div>`;
}

export function renderAbsencesSummaryHtml(records: AttendanceRecord[]): string {
  const summaries = analyzeStudentAbsences(records);
  const flagged = summaries
    .filter((s) => s.patterns.length > 0)
    .sort((a, b) => (b.patterns[0]?.severity || 0) - (a.patterns[0]?.severity || 0))
    .slice(0, 15);
  const ranked = summaries.slice(0, 40);

  const flaggedSection = flagged.length
    ? `
      <div class="stack" style="gap:8px">
        <span class="ios-settings-section-label">Dikkat Çeken Düzenler</span>
        <div class="ios-settings-group">
          ${flagged.map(renderPatternRow).join('')}
        </div>
      </div>`
    : '';

  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Devamsızlık Özeti</h2>
      ${flaggedSection}
      <div class="stack" style="gap:8px">
        ${flagged.length ? '<span class="ios-settings-section-label">En Çok Devamsızlık Yapanlar</span>' : ''}
        <div class="ios-settings-group">
          ${
            ranked.length
              ? ranked
                  .map(
                    (r) => `
            <div class="ios-settings-row" style="gap:10px">
              <div class="ios-settings-copy">
                <span class="ios-settings-title">${escapeHtml(r.name)}</span>
                <span class="ios-settings-sub">${escapeHtml(r.group)}${r.patterns[0] ? ` · ${escapeHtml(r.patterns[0].label)}` : ''}</span>
              </div>
              <span class="tiny" style="font-weight:750;color:${r.absent >= 3 ? 'var(--red)' : 'var(--muted)'};white-space:nowrap">
                ${r.absent} yok${r.excused ? ` · ${r.excused} izinli` : ''}
              </span>
            </div>`
                  )
                  .join('')
              : '<div class="ios-settings-row"><span class="muted tiny">Henüz devamsızlık kaydı yok.</span></div>'
          }
        </div>
      </div>
    </div>
  `;
}
