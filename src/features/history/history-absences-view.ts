import { copyRow, copyText, whatsappIcon } from './copy';
/**
 * Read-Only Absence Summary (`Devamsızlık Özeti`) & Regular Patterns (`Düzenli Devamsızlıklar`)
 * Includes unseen-pattern badge tracking via localStorage and 1-tap WhatsApp messaging.
 */

import { STORAGE_KEYS } from '../../data/storage/keys';
import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';
import { analyzeStudentAbsences, type StudentAbsenceSummary } from './absence-patterns';
import { buildWeeklyAdminReport } from './admin-weekly-report';
import { buildParentNotifyMessage, normalizeTrWaPhone } from './parent-notify-format';

const SEEN_PATTERNS_KEY = STORAGE_KEYS.SEEN_PATTERNS;
function getPatternSignature(s: StudentAbsenceSummary, bookId: string): string {
  return `${bookId}::${s.key}::${s.patterns.map((p) => p.label).join('|')}`;
}

function readSeenPatterns(): Set<string> {
  try {
    if (typeof localStorage === 'undefined') return new Set();
    const raw = localStorage.getItem(SEEN_PATTERNS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((x): x is string => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function getUnseenPatternCount(records: AttendanceRecord[], bookId: string): number {
  const flagged = analyzeStudentAbsences(records).filter((s) => s.patterns.length > 0);
  if (!flagged.length) return 0;
  const seen = readSeenPatterns();
  return flagged.filter((s) => !seen.has(getPatternSignature(s, bookId))).length;
}

export function markPatternsSeen(records: AttendanceRecord[], bookId: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const flagged = analyzeStudentAbsences(records).filter((s) => s.patterns.length > 0);
    const seen = readSeenPatterns();
    flagged.forEach((s) => seen.add(getPatternSignature(s, bookId)));
    localStorage.setItem(SEEN_PATTERNS_KEY, JSON.stringify([...seen]));
  } catch {
    // ignore storage quota errors
  }
}

function renderWaButton(s: StudentAbsenceSummary): string {
  return `
    <button
      type="button"
      class="btn secondary"
      style="padding:7px 10px;min-height:34px;border-radius:10px;flex-shrink:0;color:#25d366"
      data-action="absence-wa-student"
      data-student-no="${escapeHtml(s.studentNo)}"
      data-student-name="${escapeHtml(s.name)}"
      aria-label="${escapeHtml(s.name)} velisine WhatsApp mesajı gönder"
      title="Veliye WhatsApp'tan yaz"
    >${whatsappIcon}</button>`;
}

export function renderPatternsOnlyHtml(records: AttendanceRecord[], bookId: string): string {
  const seen = readSeenPatterns();
  const flagged = analyzeStudentAbsences(records)
    .filter(s => s.patterns.length > 0 && !seen.has(getPatternSignature(s, bookId)))
    .sort((a, b) => (b.patterns[0]?.severity || 0) - (a.patterns[0]?.severity || 0))
    .slice(0, 30);

  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Düzenli Devamsızlıklar</h2>
      <div class="ios-settings-group">
        ${
          flagged.length
            ? flagged
                .map((s) => {
                  const primary = s.patterns[0];
                  const color = primary?.type === 'streak' ? 'var(--red)' : 'var(--amber)';
                  const labels = s.patterns.slice(0, 2).map((p) => escapeHtml(p.label)).join(' · ');
                  return `
                    <div class="ios-settings-row" style="gap:10px;align-items:center">
                      <div class="ios-settings-copy" style="gap:3px">
                        <span class="ios-settings-title">${escapeHtml(s.group)} · ${escapeHtml(s.name)}</span>
                        <span class="tiny" style="color:${color};font-weight:650">${labels} · ${s.absent} yok</span>
                      </div>
                      ${renderWaButton(s)}
                    </div>`;
                })
                .join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Yeni uyarı yok.</span></div>'
        }
      </div>
      ${flagged.length && bookId ? '<div class="page-actions-dock top-capsule top-page-actions"><button type="button" class="btn secondary" data-action="clear-pattern-alerts">Tümünü temizle</button></div>' : ''}
    </div>
  `;
}

export function renderAbsencesSummaryHtml(records: AttendanceRecord[]): string {
  const ranked = analyzeStudentAbsences(records);

  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Devamsızlık Özeti</h2>
      ${ranked.length ? copyRow('<button type="button" class="btn secondary" data-action="copy-absence-report">Devamsızlık Raporunu Kopyala</button>') : ''}
      <div class="ios-settings-group">
        ${
          ranked.length
            ? ranked
                .map(
                  (r) => `
          <div class="ios-settings-row" style="gap:10px;align-items:center">
            <div class="ios-settings-copy">
              <span class="ios-settings-title">${escapeHtml(r.name)}</span>
              <span class="ios-settings-sub">${escapeHtml(r.group)}</span>
            </div>
            <span class="tiny" style="font-weight:750;color:${r.absent >= 3 ? 'var(--red)' : 'var(--muted)'};white-space:nowrap">
              ${r.absent} yok${r.excused ? ` · ${r.excused} izinli` : ''}
            </span>
            ${renderWaButton(r)}
          </div>`
                )
                .join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Henüz devamsızlık kaydı yok.</span></div>'
        }
      </div>
    </div>
  `;
}

export async function handleAbsenceSummaryAction(
  action: string,
  ds: DOMStringMap,
  context: FeatureContext,
  button: HTMLElement
): Promise<boolean> {
  if (action === 'copy-absence-report') {
    const students = analyzeStudentAbsences(context.getState().history.records);
    const lines = students.map(student =>
      `${student.name} · ${student.group} · ${student.absent} yok · ${student.excused} izinli`
    );
    await copyText(button, ['Devamsızlık Özeti', ...lines].join('\n'));
    return true;
  }
  if (action === 'history-copy-weekly-admin') {
    const { classes, history } = context.getState();
    const active = classes.notebooks?.find(book => book.fileId === classes.activeNotebookId);
    const text = buildWeeklyAdminReport(history.records, new Date(), active?.meta?.excusedSchedules);
    await copyText(button, text);
    return true;
  }
  if (action !== 'absence-wa-student') return false;
  const studentNo = ds.studentNo || '';
  const fullName = ds.studentName || '';
  if (!fullName) return true;

  const state = context.getState();
  const msg = buildParentNotifyMessage({
    fullName,
    studentNo,
    period: 'all',
    style: 'absent-details',
    records: state.history.records
  });

  const activeNb = (state.classes.notebooks || []).find((n) => n.fileId === state.classes.activeNotebookId);
  const rawPhone = studentNo ? activeNb?.meta?.parentPhones?.[studentNo] || '' : '';
  const waPhone = normalizeTrWaPhone(rawPhone);
  const url = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
