import type { AttendanceRecord, FeatureContext, NotebookGroup } from '../../data/index';
import { managerNumber, plusPilot } from '../../shared/plus';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

export function quickMenu(group: NotebookGroup) {
  return `<button type="button" class="icon-btn ghost quick-trigger" data-action="quick-menu"
    aria-haspopup="dialog" aria-label="${escapeHtml(group.name)} hızlı yoklama" title="Hızlı yoklama"
    data-yoklama-id="${escapeHtml(group.yoklamaId)}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.09 12.56a1 1 0 0 0 .76 1.64H12l-1 7.8 8.91-10.56a1 1 0 0 0-.76-1.64H12z"/></svg></button>`;
}

export function showQuickMenu(trigger: HTMLElement, group: NotebookGroup, requireNote: boolean) {
  const card = trigger.closest('article');
  if (!card) return;
  const menu = document.createElement('dialog');
  menu.className = 'quick-menu';
  menu.setAttribute('aria-label', group.name + ' hızlı yoklama');
  const options = [
    ['+', 'Tümü var'],
    ['-', 'Tümü yok'],
    ['i', 'Tümü izinli'],
    ['copy', 'Önceki dersi kopyala']
  ] as const;

  function alignMenu() {
    const bounds = card!.getBoundingClientRect();
    const gap = 8;
    const below = bounds.bottom + gap;
    const above = bounds.top - menu.offsetHeight - gap;
    const top = below + menu.offsetHeight <= innerHeight - gap || above < gap ? below : above;
    menu.style.top = Math.max(gap, Math.min(top, innerHeight - menu.offsetHeight - gap)) + 'px';
    menu.style.left = Math.max(gap, bounds.right - menu.offsetWidth) + 'px';
  }

  const note = document.createElement('input');
  if (requireNote) {
    note.className = 'clean-search-input';
    note.placeholder = 'Ders veya not';
    note.setAttribute('aria-label', note.placeholder);
    note.required = true;
    menu.append(note);
  }

  for (const [symbol, label] of options) {
    const button = document.createElement('button');
    button.className = 'take-menu-item';
    button.textContent = label;
    button.disabled = symbol === 'copy' && !group.sessionColumns?.some((_, index) => group.sessionHeaders?.[index] !== '');
    button.addEventListener('click', () => {
      const selected = menu.querySelector('button.is-selected');
      if (selected === button) return;
      selected?.classList.remove('is-selected');
      menu.querySelector('.quick-confirm')?.remove();
      button.classList.add('is-selected');
      const confirm = document.createElement('div');
      confirm.className = 'quick-confirm';
      confirm.innerHTML = `<span>Emin misin?</span><button type="button" data-action="quick-save">Eminim</button>`;
      const save = confirm.querySelector('button')!;
      save.dataset.yoklamaId = group.yoklamaId;
      save.dataset.symbol = symbol;
      save.addEventListener('click', event => {
        if (requireNote && !note.value.trim()) {
          event.stopPropagation();
          note.value = '';
          note.reportValidity();
          return;
        }
        save.dataset.course = note.value.trim();
      });
      button.after(confirm);
      alignMenu();
    });
    menu.append(button);
  }
  const close = () => menu.close();
  menu.addEventListener('click', event => {
    if (event.target === menu && !menu.hasAttribute('aria-busy')) close();
  });
  menu.addEventListener('cancel', event => {
    if (menu.hasAttribute('aria-busy')) event.preventDefault();
  });
  menu.addEventListener('close', () => {
    window.removeEventListener('resize', alignMenu);
    card.classList.remove('quick-active');
    menu.remove();
  }, { once: true });
  card.classList.add('quick-active');
  document.body.append(menu);
  menu.showModal();
  alignMenu();
  window.addEventListener('resize', alignMenu);
}

export function managerSummary(record: AttendanceRecord) {
  const entries = record.entries || [];
  const present = entries.filter(entry => entry.status === 'present').length;
  const absent = entries.filter(entry => entry.status === 'absent').length;
  const excused = entries.filter(entry => entry.status === 'excused').length;
  const time = new Date(record.takenAt).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
  const name = record.courseName ? record.listName.split(' · ')[0] : record.listName;
  return `${name} · ${time}\nVar: ${present} · Yok: ${absent} · İzinli: ${excused}`;
}

export function shareWithManager(context: FeatureContext, data: DOMStringMap) {
  const { classes, history } = context.getState();
  const book = classes.notebooks?.find(item => item.fileId === classes.activeNotebookId);
  const phone = managerNumber(book?.meta?.managerPhone || '');
  const record = history.records.find(item => item.id === data.attendanceId);
  if (!plusPilot || !phone || book?.fileId !== data.book || !record?.entries?.length) {
    toast('Defteri ve idareci numarasını kontrol edin.', 'err');
    return;
  }
  const message = encodeURIComponent(managerSummary(record));
  window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
}
