import { escapeHtml } from '../../shared/sanitization';

export function leaveDuration(label: string, state: {dayCount: number; useMinutes: boolean; isSaving: boolean}) {
  const picker = state.useMinutes ? minutePicker(state.isSaving) : dayPicker(state.dayCount);
  return `<div class="stack wizard-focus-stage" style="gap:16px">
    <div class="stack" style="gap:4px">
      <span class="onboarding-eyebrow">${escapeHtml(label)}</span>
      <h2 class="wizard-hero-question" style="margin:0">Ne kadar izinli?</h2>
    </div>
    <div class="ios-segmented" role="group" aria-label="İzin süresi">
      ${['Gün', 'Dakika'].map((unit, i) => {
        const active = state.useMinutes === (i === 1);
        return `<button type="button" class="ios-segmented-btn ${active ? 'active' : ''}"
          aria-pressed="${active}" data-action="leave-unit" data-unit="${i}">${unit}</button>`;
      }).join('')}
    </div>
    ${picker}
  </div>`;
}

function minutePicker(saving: boolean) {
  return `<div class="ios-wheel-wrap minute-picker">
      <button type="button" class="ios-wheel-step" data-action="minute-step" data-delta="-5" aria-label="5 dakika azalt">−</button>
      <label><input id="leaveMinutes" type="number" min="1" max="1440" value="15" inputmode="numeric" aria-label="İzin süresi (dakika)"> dakika</label>
      <button type="button" class="ios-wheel-step" data-action="minute-step" data-delta="5" aria-label="5 dakika artır">+</button>
    </div>
    <button type="button" class="btn wizard-primary-cta" data-action="excused-minutes" ${saving ? 'disabled' : ''}>Şimdi başlat</button>`;
}

function dayPicker(days: number) {
    const prev2 = days > 2 ? days - 2 : null;
    const prev1 = days > 1 ? days - 1 : null;
    const next1 = days < 30 ? days + 1 : null;
    const next2 = days < 29 ? days + 2 : null;
    const wheelItem = (val: number | null, cls: string) =>
      val === null
        ? `<span class="ios-wheel-item ${cls}" aria-hidden="true"></span>`
        : `<button type="button" class="ios-wheel-item ${cls}" data-action="excused-set-day-count" data-days="${val}">${val}</button>`;

  return `<div class="ios-wheel-wrap">
          <button type="button" class="ios-wheel-step" data-action="excused-step-days" data-delta="-1" aria-label="Azalt" ${days <= 1 ? 'disabled' : ''}>−</button>
          <div class="ios-wheel-drum" role="spinbutton" aria-valuenow="${days}" aria-valuemin="1" aria-valuemax="30" aria-label="İzin gün sayısı">
            <div class="ios-wheel-band" aria-hidden="true"></div>
            ${wheelItem(prev2, 'far')}
            ${wheelItem(prev1, 'near')}
            <div class="ios-wheel-item active">${days} <span>gün</span></div>
            ${wheelItem(next1, 'near')}
            ${wheelItem(next2, 'far')}
          </div>
          <button type="button" class="ios-wheel-step" data-action="excused-step-days" data-delta="1" aria-label="Artır" ${days >= 30 ? 'disabled' : ''}>+</button>
        </div>
        <button type="button" class="btn wizard-primary-cta" data-action="excused-confirm-days">
          Devam Et (${days} Gün)
        </button>`;
}
