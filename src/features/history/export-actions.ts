/**
 * History Clipboard Export Subsystem
 * Vibecoding-Safe Native DOM Architecture
 */

import type { FeatureContext, AttendanceRecord } from '../../data/models/types';
import { dayKey } from '../../shared/date';
import { toast } from '../../shared/toast';
import { shareOrCopyText } from '../../shared/web-apis';

/**
 * Copies a single attendance session summary to the system clipboard.
 */
export async function copySingleAttendance(
  attendanceId: string,
  context: FeatureContext,
  btn?: HTMLElement | null
): Promise<void> {
  const state = context.getState();
  try {
    let r = state.history.sessionDetailsCache[attendanceId];
    const h = state.history.records.find((x) => x.id === attendanceId);
    if (!r && h?.entries) {
      r = { attendance: h, entries: h.entries };
      context.setState({
        history: { sessionDetailsCache: { ...state.history.sessionDetailsCache, [attendanceId]: r } }
      });
    }
    if (!r) throw new Error('Yoklama kaydı bulunamadı.');

    const day = h ? dayKey(h.takenAt) : '';
    const sameGroup = state.history.records
      .filter((x) => x.listId === r.attendance.listId && dayKey(x.takenAt) === day && !x.archivedAt)
      .sort((a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime());
    const sessionIdx = sameGroup.findIndex((x) => x.id === attendanceId);
    const sessionLabel = sameGroup.length > 1 ? ` (${sessionIdx + 1}/${sameGroup.length})` : '';

    const dt = new Date(r.attendance.takenAt);
    const date = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt);

    const sortedEntries = [...r.entries].sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'tr')
    );
    const absent = sortedEntries.filter((e) => e.status === 'absent');
    const excused = sortedEntries.filter((e) => e.status === 'excused');

    let text = `${r.attendance.listName} · ${date}${sessionLabel}\n`;
    if (!absent.length && !excused.length) {
      text += '\n+';
    } else {
      const lines: string[] = [];
      absent.forEach((e) => lines.push(`- ${e.firstName} ${e.lastName}`));
      excused.forEach((e) => lines.push(`i ${e.firstName} ${e.lastName}`));
      text += '\n' + lines.join('\n');
    }

    const outcome = await shareOrCopyText({
      title: `${r.attendance.listName} · ${date}`,
      text
    });
    if (outcome === 'cancelled') return;
    if (btn) {
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 650);
    }
    toast(outcome === 'shared' ? 'Yoklama paylaşıldı.' : 'Yoklama kopyalandı.');
  } catch (e: unknown) {
    const err = e as { message?: string };
    toast(err.message || 'Kopyalanamadı.');
  }
}

/**
 * Copies aggregated multi-session summary for a history group to clipboard.
 */
export async function copyHistoryAll(
  key: string,
  context: FeatureContext,
  btn?: HTMLElement | null
): Promise<void> {
  const state = context.getState();
  const cache = (context as unknown as { _historyGroupCache?: Record<string, { items: AttendanceRecord[] }> })
    ._historyGroupCache?.[key];
  if (!cache || !cache.items.length) return;

  try {
    const cacheCopy = { ...state.history.sessionDetailsCache };
    for (const h of cache.items) {
      if (!cacheCopy[h.id] && h.entries) {
        cacheCopy[h.id] = { attendance: h, entries: h.entries };
      }
    }
    context.setState({ history: { sessionDetailsCache: cacheCopy } });

    const firstRecord = cache.items[0];
    const first = firstRecord ? cacheCopy[firstRecord.id] : undefined;
    if (!first) return;
    const dt = new Date(first.attendance.takenAt);
    const date = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt);
    const n = cache.items.length;

    let text = `${first.attendance.listName} · ${date}`;

    if (n === 1) {
      const h = cache.items[0];
      const r = h ? cacheCopy[h.id] : undefined;
      if (!r) return;
      const sortedEntries = [...r.entries].sort((a, b) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'tr')
      );
      const absent = sortedEntries.filter((e) => e.status === 'absent');
      const excused = sortedEntries.filter((e) => e.status === 'excused');
      if (!absent.length && !excused.length) {
        text += '\n\n+';
      } else {
        const lines: string[] = [];
        absent.forEach((e) => lines.push(`- ${e.firstName} ${e.lastName}`));
        excused.forEach((e) => lines.push(`i ${e.firstName} ${e.lastName}`));
        text += '\n\n' + lines.join('\n');
      }
    } else {
      cache.items.forEach((h, idx) => {
        const r = cacheCopy[h.id];
        if (!r) return;
        const sortedEntries = [...r.entries].sort((a, b) =>
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'tr')
        );
        const absent = sortedEntries.filter((e) => e.status === 'absent');
        const excused = sortedEntries.filter((e) => e.status === 'excused');
        text += `\n\n${idx + 1}. Ders:`;
        if (!absent.length && !excused.length) {
          text += '\n+';
        } else {
          const lines: string[] = [];
          absent.forEach((e) => lines.push(`- ${e.firstName} ${e.lastName}`));
          excused.forEach((e) => lines.push(`i ${e.firstName} ${e.lastName}`));
          text += '\n' + lines.join('\n');
        }
      });
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
    if (btn) {
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 650);
    }
    toast('Tüm yoklamalar kopyalandı.');
  } catch (e: unknown) {
    const err = e as { message?: string };
    toast(err.message || 'Kopyalanamadı.');
  }
}
