/**
 * Modern Dark-Mode Custom Date & Time Picker for Take Attendance
 * Replaces ugly native browser `<input type="datetime-local">` popup with
 * a crisp, zero-dependency, iOS-inspired calendar + time stepper panel.
 */

import type { FeatureContext } from '../../data/index';
import type { TakeAttendanceSessionState } from './take-attendance';

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];
const TR_DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

let viewYear = new Date().getFullYear();
let viewMonth = new Date().getMonth();

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseLocal(val: string): { y: number; m: number; d: number; h: number; min: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(val || '');
  if (match) {
    return {
      y: Number(match[1]),
      m: Number(match[2]) - 1,
      d: Number(match[3]),
      h: Number(match[4]),
      min: Number(match[5])
    };
  }
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate(), h: now.getHours(), min: now.getMinutes() };
}

function formatLocal(y: number, m: number, d: number, h: number, min: number): string {
  return `${y}-${pad2(m + 1)}-${pad2(d)}T${pad2(h)}:${pad2(min)}`;
}

export function syncPickerCalendarMonth(dateTimeLocal: string): void {
  const p = parseLocal(dateTimeLocal);
  viewYear = p.y;
  viewMonth = p.m;
}

export function renderCustomDatePickerHtml(takeState: TakeAttendanceSessionState): string {
  if (!takeState.showDatePicker) return '';

  const sel = parseLocal(takeState.dateTimeLocal);
  const now = new Date();
  const todayY = now.getFullYear();
  const todayM = now.getMonth();
  const todayD = now.getDate();

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: string[] = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push('<span class="dtp-cell empty" aria-hidden="true"></span>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const isSelected = viewYear === sel.y && viewMonth === sel.m && day === sel.d;
    const isToday = viewYear === todayY && viewMonth === todayM && day === todayD;
    const cls = ['dtp-cell', 'dtp-day', isSelected ? 'selected' : '', isToday ? 'today' : '']
      .filter(Boolean)
      .join(' ');
    cells.push(
      `<button type="button" class="${cls}" data-action="take-dt-pick-day" data-day="${day}" aria-pressed="${isSelected}">${day}</button>`
    );
  }

  return `
    <div class="dtp-panel" role="dialog" aria-label="Tarih ve saat seçici">
      <div class="dtp-head">
        <div class="dtp-quick">
          <button type="button" class="dtp-chip" data-action="take-dt-quick" data-offset="0">Bugün</button>
          <button type="button" class="dtp-chip" data-action="take-dt-quick" data-offset="-1">Dün</button>
        </div>
        <div class="dtp-nav">
          <button type="button" class="dtp-nav-btn" data-action="take-dt-prev-month" aria-label="Önceki ay">‹</button>
          <span class="dtp-month-label">${TR_MONTHS[viewMonth]} ${viewYear}</span>
          <button type="button" class="dtp-nav-btn" data-action="take-dt-next-month" aria-label="Sonraki ay">›</button>
        </div>
      </div>

      <div class="dtp-weekdays" aria-hidden="true">
        ${TR_DAYS.map((d) => `<span>${d}</span>`).join('')}
      </div>
      <div class="dtp-grid">${cells.join('')}</div>

      <div class="dtp-time-bar">
        <div class="dtp-time-group">
          <button type="button" class="dtp-step-btn" data-action="take-dt-step-hour" data-delta="-1" aria-label="Saati azalt">−</button>
          <span class="dtp-time-val">${pad2(sel.h)}</span>
          <button type="button" class="dtp-step-btn" data-action="take-dt-step-hour" data-delta="1" aria-label="Saati artır">+</button>
        </div>
        <span class="dtp-colon" aria-hidden="true">:</span>
        <div class="dtp-time-group">
          <button type="button" class="dtp-step-btn" data-action="take-dt-step-min" data-delta="-5" aria-label="Dakikayı azalt">−</button>
          <span class="dtp-time-val">${pad2(sel.min)}</span>
          <button type="button" class="dtp-step-btn" data-action="take-dt-step-min" data-delta="5" aria-label="Dakikayı artır">+</button>
        </div>
        <button type="button" class="dtp-done-btn" data-action="take-dt-close">Tamam</button>
      </div>
    </div>
  `;
}

export async function handleTakeDatePickerAction(
  action: string,
  ds: DOMStringMap,
  take: TakeAttendanceSessionState,
  onDateChanged: () => void,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'take-open-date-picker') {
    take.showDatePicker = !take.showDatePicker;
    if (take.showDatePicker) syncPickerCalendarMonth(take.dateTimeLocal);
    await context.refresh();
    return true;
  }

  if (action === 'take-dt-close') {
    take.showDatePicker = false;
    await context.refresh();
    return true;
  }

  if (action === 'take-dt-prev-month' || action === 'take-dt-next-month') {
    const delta = action === 'take-dt-prev-month' ? -1 : 1;
    const next = new Date(viewYear, viewMonth + delta, 1);
    viewYear = next.getFullYear();
    viewMonth = next.getMonth();
    await context.refresh();
    return true;
  }

  if (action === 'take-dt-pick-day' && ds.day) {
    const p = parseLocal(take.dateTimeLocal);
    take.dateTimeLocal = formatLocal(viewYear, viewMonth, Number(ds.day), p.h, p.min);
    onDateChanged();
    await context.refresh();
    return true;
  }

  if (action === 'take-dt-quick' && ds.offset !== undefined) {
    const p = parseLocal(take.dateTimeLocal);
    const target = new Date();
    target.setDate(target.getDate() + Number(ds.offset));
    viewYear = target.getFullYear();
    viewMonth = target.getMonth();
    take.dateTimeLocal = formatLocal(viewYear, viewMonth, target.getDate(), p.h, p.min);
    onDateChanged();
    await context.refresh();
    return true;
  }

  if (action === 'take-dt-step-hour' && ds.delta) {
    const p = parseLocal(take.dateTimeLocal);
    const h = (p.h + Number(ds.delta) + 24) % 24;
    take.dateTimeLocal = formatLocal(p.y, p.m, p.d, h, p.min);
    await context.refresh();
    return true;
  }

  if (action === 'take-dt-step-min' && ds.delta) {
    const p = parseLocal(take.dateTimeLocal);
    const min = (p.min + Number(ds.delta) + 60) % 60;
    take.dateTimeLocal = formatLocal(p.y, p.m, p.d, p.h, min);
    await context.refresh();
    return true;
  }

  return false;
}
