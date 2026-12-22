const TR_MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const TR_DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

export function renderMultiCalendarHtml(todayStr: string, state: { viewYear: number; viewMonth: number; selectedDates: Set<string> }): string {
  const firstOfMonth = new Date(state.viewYear, state.viewMonth, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
  const cells: string[] = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push('<span class="dtp-cell empty" aria-hidden="true"></span>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const ds = `${state.viewYear}-${String(state.viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isPast = ds < todayStr;
    const isSel = state.selectedDates.has(ds);
    const isToday = ds === todayStr;
    const cls = ['dtp-cell', 'dtp-day', isSel ? 'selected' : '', isToday ? 'today' : ''].filter(Boolean).join(' ');
    cells.push(
      `<button type="button" class="${cls}" data-action="excused-toggle-date" data-date="${ds}" ${isPast ? 'disabled style="opacity:0.25"' : ''} aria-pressed="${isSel}">${day}</button>`
    );
  }

  return `
    <div class="dtp-panel">
      <div class="dtp-head" style="justify-content:center">
        <div class="dtp-nav">
          <button type="button" class="dtp-nav-btn" data-action="excused-cal-prev" aria-label="Önceki ay">‹</button>
          <span class="dtp-month-label">${TR_MONTHS[state.viewMonth]} ${state.viewYear}</span>
          <button type="button" class="dtp-nav-btn" data-action="excused-cal-next" aria-label="Sonraki ay">›</button>
        </div>
      </div>
      <div class="dtp-weekdays" aria-hidden="true">${TR_DAYS.map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="dtp-grid">${cells.join('')}</div>
    </div>
  `;
}

