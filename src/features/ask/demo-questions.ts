import type { AttendanceRecord } from '../../data/models/types';
import { dayKey, todayKey } from '../../shared/date';

const examples = {
  absent: ['kimler yok', 'kim gelmedi', 'gelmeyen öğrenciler', 'devamsızlar kimler', 'kim derse katılmadı'],
  excused: ['kim izinli', 'izin alanlar', 'izinliler kimler', 'hangi öğrenciler izinli'],
  frequent: ['en çok kim gelmedi', 'en çok devamsızlık yapanlar', 'en fazla kim yoktu', 'devamsızlığı en yüksek öğrenciler'],
  summary: [
    'yoklama özeti', 'yoklama nedir', 'yoklama durumu', 'yoklama nasıl',
    'katılım oranı kaç', 'durum nasıl', 'genel bir özet çıkar', 'devam oranı nedir'
  ]
};
type Intent = keyof typeof examples;

function normalize(value: string) {
  return value.toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// Character trigrams let the nearest-neighbour classifier tolerate Turkish endings and typos.
function features(text: string) {
  const padded = ' ' + text + ' ';
  return new Set(Array.from({ length: text.length }, (_, i) => padded.slice(i, i + 3)));
}

const samples = (Object.keys(examples) as Intent[]).flatMap(intent =>
  examples[intent].map(text => ({ intent, grams: features(normalize(text)) }))
);

function classify(text: string) {
  const query = features(text);
  if (!query.size) return;
  const scores = new Map<Intent, number>();
  for (const { intent, grams } of samples) {
    const common = [...grams].filter(g => query.has(g)).length;
    const similarity = common / Math.sqrt(query.size * grams.size);
    scores.set(intent, Math.max(similarity, scores.get(intent) || 0));
  }
  const [best, next] = [...scores].sort((a, b) => b[1] - a[1]);
  if (!best || best[1] < 0.55 || best[1] - (next?.[1] || 0) < 0.09) return;
  return best[0];
}

const periodPattern = /\b(son 7 gun(?:luk|un)?|bu hafta(?:ki|nin)?|bugun(?:ku|ki|un)?|dun(?:ku|ki|un)?)\b/g;

function normalizePeriod(raw: string): 'bugun' | 'dun' | 'son 7 gun' | 'bu hafta' {
  if (raw.startsWith('son 7 gun')) return 'son 7 gun';
  if (raw.startsWith('bu hafta')) return 'bu hafta';
  if (raw.startsWith('dun')) return 'dun';
  return 'bugun';
}

export function demoAnswer(question: string, records: AttendanceRecord[], today = todayKey()) {
  const text = normalize(question.slice(0, 160));
  const periods = [...text.matchAll(periodPattern)];
  const matched = periods[0];
  if (!matched || periods.length !== 1) return;
  const period = normalizePeriod(matched[0]);
  const request = text.replace(matched[0], '').trim();
  if (/\d|\b(ay|hafta|gun|dun|bugun|haric|sadece|sinif|yaz|kaydet|gonder|sil|degil)\b/.test(request)) return;
  const intent = classify(request);
  if (!intent) return;

  if (intent === 'frequent' && period === 'bu hafta') {
    return answerWeeklyQuery({ action: 'mostAbsent', period: 'thisWeek' }, records, today);
  }
  return countAnswers(intent, period, records, today);
}

export function answerWeeklyQuery(query: unknown, records: AttendanceRecord[], today = todayKey()) {
  if (!query || typeof query !== 'object' || Array.isArray(query)) return;
  if (Object.keys(query).length !== 2 || !('action' in query) || !('period' in query)) return;
  if (query.action !== 'mostAbsent' || query.period !== 'thisWeek') return;
  return countAnswers('frequent', 'bu hafta', records, today);
}

function countAnswers(intent: Intent, period: string, records: AttendanceRecord[], today: string) {
  const date = new Date(today);
  const offset = period === 'dun' ? 1 : period === 'son 7 gun' ? 6 :
    period === 'bu hafta' ? (date.getUTCDay() + 6) % 7 : 0;
  date.setUTCDate(date.getUTCDate() - offset);
  const start = date.toISOString().slice(0, 10);
  const end = period === 'dun' ? start : today;
  const sessions = records.filter(record => {
    const day = dayKey(record.takenAt);
    return !record.archivedAt && day >= start && day <= end;
  });
  const scope = (start === end ? end : start + ' – ' + end) + ' · Tüm sınıflar · ' + sessions.length + ' ders';
  const entries = sessions.flatMap(session => session.entries || []);
  if (!entries.length) return { scope, title: 'Kayıt yok', lines: [] };
  const absent = entries.filter(e => e.status === 'absent');
  const excused = entries.filter(e => e.status === 'excused');
  if (intent === 'summary') {
    const present = entries.length - absent.length - excused.length;
    const rate = (100 * present / (present + absent.length)).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
    return { scope, title: present + absent.length ? 'Katılım %' + rate + ' · İzinliler hariç' : 'Tüm kayıtlar izinli',
      lines: [present + ' var · ' + absent.length + ' yok · ' + excused.length + ' izinli', 'Her ders ayrı sayıldı.'] };
  }
  const counts = new Map<string, { name: string; count: number }>();
  for (const entry of intent === 'excused' ? excused : absent) {
    const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
    const count = (counts.get(entry.studentId)?.count || 0) + 1;
    counts.set(entry.studentId, { name, count });
  }
  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);
  if (!ranked.length) {
    return { scope, title: intent === 'excused' ? 'İzinli öğrenci yok' : 'Devamsız öğrenci yok', lines: [] };
  }
  const selected = intent === 'frequent' ? ranked.filter(({ count }) => count === ranked[0]?.count) : ranked;
  const label = intent === 'excused' ? 'İzinliler' : intent === 'frequent' ? 'En çok gelmeyenler' : 'Gelmeyenler';
  return { scope, title: label + ' · ' + selected.length + ' öğrenci',
    lines: selected.map(({ name, count }) => name + ' — ' + count + ' ders') };
}
