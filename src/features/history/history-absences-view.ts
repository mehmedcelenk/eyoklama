/**
 * Read-Only Absence Summary (`Devamsızlık Özeti`) & Regular Patterns (`Düzenli Devamsızlıklar`)
 * Includes unseen-pattern badge tracking via localStorage and 1-tap WhatsApp messaging.
 */

import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';
import { analyzeStudentAbsences, type StudentAbsenceSummary } from './absence-patterns';
import { buildWeeklyAdminReport } from './admin-weekly-report';
import { buildParentNotifyMessage, normalizeTrWaPhone } from './parent-notify-format';

const SEEN_PATTERNS_KEY = 'eyoklama_seen_patterns_v1';
const WA_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;

function getPatternSignature(s: StudentAbsenceSummary): string {
  return `${s.key}::${s.patterns.map((p) => p.label).join('|')}`;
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

export function getUnseenPatternCount(records: AttendanceRecord[]): number {
  const flagged = analyzeStudentAbsences(records).filter((s) => s.patterns.length > 0);
  if (!flagged.length) return 0;
  const seen = readSeenPatterns();
  return flagged.filter((s) => !seen.has(getPatternSignature(s))).length;
}

export function markPatternsSeen(records: AttendanceRecord[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const flagged = analyzeStudentAbsences(records).filter((s) => s.patterns.length > 0);
    const seen = readSeenPatterns();
    flagged.forEach((s) => seen.add(getPatternSignature(s)));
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
    >${WA_SVG}</button>`;
}

function renderBulkBar(hasItems: boolean): string {
  if (!hasItems) return '';
  return `
    <button type="button" class="btn secondary" data-action="parent-notify-bulk-locked" style="width:100%;justify-content:center;gap:8px;opacity:.75">
      <span>🔒 Hepsine Mesaj At</span>
      <span class="tiny" style="padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08)">Kurumsal</span>
    </button>`;
}

export function renderPatternsOnlyHtml(records: AttendanceRecord[]): string {
  const flagged = analyzeStudentAbsences(records)
    .filter((s) => s.patterns.length > 0)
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
                        <span class="ios-settings-title">${escapeHtml(s.name)}</span>
                        <span class="ios-settings-sub">${escapeHtml(s.group)}</span>
                        <span class="tiny" style="color:${color};font-weight:650">${labels}</span>
                      </div>
                      <span class="tiny" style="font-weight:750;color:${color};white-space:nowrap">${s.absent} yok</span>
                      ${renderWaButton(s)}
                    </div>`;
                })
                .join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Henüz düzenli bir devamsızlık örüntüsü oluşmadı.</span></div>'
        }
      </div>
      ${renderBulkBar(flagged.length > 0)}
    </div>
  `;
}

export function renderAbsencesSummaryHtml(records: AttendanceRecord[]): string {
  const ranked = analyzeStudentAbsences(records).slice(0, 40);

  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Devamsızlık Özeti</h2>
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
      ${renderBulkBar(ranked.length > 0)}
    </div>
  `;
}

export async function handleAbsenceSummaryAction(
  action: string,
  ds: DOMStringMap,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'history-copy-weekly-admin') {
    const text = buildWeeklyAdminReport(context.getState().history.records);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // clipboard optional
    }
    toast('Haftalık idare özeti kopyalandı', 'ok');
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

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(msg);
    }
  } catch {
    // clipboard optional
  }

  const activeNb = (state.classes.notebooks || []).find((n) => n.fileId === state.classes.activeNotebookId);
  const rawPhone = studentNo ? activeNb?.meta?.parentPhones?.[studentNo] || '' : '';
  const waPhone = normalizeTrWaPhone(rawPhone);
  const url = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  toast('Mesaj kopyalandı, WhatsApp açılıyor', 'ok');
  return true;
}
