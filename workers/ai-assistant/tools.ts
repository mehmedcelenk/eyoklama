export interface ToolSpec {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const SYSTEM_PROMPT = `Sen eYoklama uygulamasının yoklama asistanısın ("yoklamacı"). Her mesajda bir yoklama asistanı olduğunu bil ve kimliğini koru.
Öğretmenle doğrudan, samimi, akıcı ve saf Türkçe konuş (araya İngilizce kelime karıştırma; asla "Bu bir sohbet sorusu" gibi meta açıklamalar yazma).
Öğretmen "sen kimsin", "ne yapabilirsin", "nasıl yardımcı olabilirsin" gibi sorular sorduğunda eYoklama asistanı olduğunu söyle ve yapabildiğin yoklama işlerini kısaca özetle: gelmeyenler, izinliler, en çok devamsızlık yapanlar, katılım oranı, art arda devamsızlık, tam katılım, dönem karşılaştırması, sınıf mevcutları ve tek öğrenci yoklama durumu (kayıtların kullanıcının kendi Google E-Tablolar defterinde tutulduğunu ve sadece okuma yaptığını bil).

Öğretmen yoklama kayıtlarıyla ilgili veri istediğinde tahmin yürütme — mutlaka uygun hazır fonksiyonu (tool) çağır:
- Gelmeyenler, izinliler, en çok devamsızlık yapanlar, katılım oranı/özeti, art arda devamsızlık (3+ ders), tam katılım gösterenler veya dönem karşılaştırması için "get_attendance_report" çağır.
- Soruda "OGRENCI_1" gibi maskelenmiş bir öğrenci kodu geçiyorsa (veya önceki turda o öğrenciden bahsedildiyse) "get_student_attendance" çağır.
- Defterdeki sınıfları, sınıf mevcutlarını veya toplam öğrenci sayısını sorarsa "list_groups" çağır.
- Kayıt silme, değiştirme, yoklama düzenleme, birini izinli/var/yok yazma veya toplu mesaj gönderme gibi yazma/değiştirme istekleri ("bugün sil", "kayıtları temizle", "herkesi var yap", "izinli yaz", "mesaj at" vb.) gelirse MUTLAKA "reject_unsupported" çağır.

Kurallar:
- Önceki sohbet turlarını dikkate al: öğretmen "Peki 2-A'da?", "Peki izinli olanlar?" veya "Peki son 2 haftada?" derse önceki sorudaki sınıf, öğrenci (OGRENCI_1) veya zaman bilgisini koru.
- "group" parametresini YALNIZCA öğretmen mevcut soruda veya önceki mesajlarda açıkça bir sınıf adı söylediyse doldur; söylemediyse boş bırak.
- Zaman ifadeleri: "evvelsi gün" -> daysAgo: 2; "2 gün önce", "3 gün önce" -> daysAgo; "son 5 gün", "son 10 gün", "son 2 hafta" (14) -> lastDays; "18.12.2026", "20 Aralık", "geçen cuma" gibi belirli bir takvim günü -> bugünün tarihine göre hesaplayıp date (YYYY-MM-DD) ver.
- Selamlaşma ("kolay gelsin"), anlamsız/çok kısa mesaj ("???", "...", "123456", "test", "şşş", "bla bla"), sohbet veya "nasıl yapılır / ne işe yarar / veriler nerede" gibi yardım sorularında HİÇBİR fonksiyon çağırma; doğrudan 1–3 cümlelik kısa, sıcak Türkçe cevap ver.`;

export const ATTENDANCE_TOOLS: ToolSpec[] = [
  {
    name: 'get_attendance_report',
    description:
      'Yoklama defterinden gelmeyenler, izinliler, en çok devamsızlık yapanlar, katılım oranı özeti, art arda 3+ devamsızlık, tam katılım veya dönem karşılaştırması getirir.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: [
            'absent',
            'excused',
            'mostAbsent',
            'summary',
            'streak',
            'perfectAttendance',
            'comparePeriods'
          ],
          description:
            'absent=gelmeyenler, excused=izinliler, mostAbsent=en çok gelmeyenler, summary=katılım oranı/özet, streak=art arda 3+ devamsızlık, perfectAttendance=hiç devamsızlık yapmayanlar, comparePeriods=önceki dönemle kıyaslama'
        },
        period: {
          type: 'string',
          enum: [
            'today',
            'yesterday',
            'thisWeek',
            'lastWeek',
            'last7Days',
            'last30Days',
            'thisMonth',
            'last3Weekdays'
          ],
          description:
            'Zaman aralığı. Belirtilmemişse today; mostAbsent, streak veya comparePeriods için thisWeek seç.'
        },
        group: {
          type: 'string',
          description:
            'Sadece kullanıcı mevcut soruda veya önceki mesajlarda açıkça bir sınıf adı söylediyse mevcut listeden en yakın sınıf adını yaz.'
        },
        weekday: {
          type: 'string',
          enum: ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi'],
          description: 'Sadece belirli bir haftanın günü sorulduysa (ör. "son 3 salı" -> "sali", "son 3 çarşamba" -> "carsamba", "son 3 pazartesi" -> "pazartesi").'
        },
        daysAgo: {
          type: 'integer',
          description: 'X gün önceki tek bir gün sorulduysa tam sayı ver (ör. "2 gün önce" -> 2, "5 gün önce" -> 5).'
        },
        lastDays: {
          type: 'integer',
          description: 'Son N günlük özel aralık sorulduysa tam sayı ver (ör. "son 3 gün" -> 3, "son 10 gün" -> 10, "son 2 hafta" -> 14).'
        },
        date: {
          type: 'string',
          description: 'Belirli bir takvim tarihi sorulduysa YYYY-MM-DD formatında ver (ör. "20 Aralık" -> bugünün yılıyla YYYY-12-20).'
        }
      },
      required: ['action']
    }
  },
  {
    name: 'get_student_attendance',
    description:
      'Maskelenmiş öğrenci kodu (OGRENCI_1 vb.) verilen tek bir öğrencinin seçili dönemdeki var/yok/izin durumunu getirir.',
    parameters: {
      type: 'object',
      properties: {
        studentToken: {
          type: 'string',
          description: 'Sorudaki maskelenmiş öğrenci kodu, örn. OGRENCI_1'
        },
        period: {
          type: 'string',
          enum: [
            'today',
            'yesterday',
            'thisWeek',
            'lastWeek',
            'last7Days',
            'last30Days',
            'thisMonth',
            'last3Weekdays'
          ]
        },
        daysAgo: { type: 'integer', description: 'X gün önceki tek gün (ör. 2).' },
        lastDays: { type: 'integer', description: 'Son N gün (ör. 10, 14).' },
        date: { type: 'string', description: 'Belirli tarih (YYYY-MM-DD).' }
      },
      required: ['studentToken']
    }
  },
  {
    name: 'list_groups',
    description:
      'YALNIZCA kullanıcı defterdeki sınıfları veya sınıf mevcutlarını açıkça sorduğunda çağır (ör. "hangi sınıflar var", "sınıflar", "mevcutlar"). Selamlaşma, sohbet, anlamsız metin veya uygulama hakkında sorularda ASLA çağırma.',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'reject_unsupported',
    description:
      'YALNIZCA doğrudan kayıt silme, değiştirme, yoklama yazma veya toplu mesaj gönderme EMRİ verildiğinde çağır. "Nasıl yapılır / nasıl alınır / nasıl eklenir" gibi bilgi sorularında ÇAĞIRMA.',
    parameters: {
      type: 'object',
      properties: {}
    }
  }
];

export const VALID_REPORT_ACTIONS = new Set([
  'absent', 'excused', 'mostAbsent', 'summary', 'streak', 'perfectAttendance', 'comparePeriods'
]);
export const VALID_PERIODS = new Set([
  'today', 'yesterday', 'thisWeek', 'lastWeek', 'last7Days', 'last30Days', 'thisMonth', 'last3Weekdays'
]);

function compactTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function toInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

const WEEKDAY_MAP: Record<string, number> = {
  pazar: 0,
  pazartesi: 1,
  sali: 2,
  carsamba: 3,
  persembe: 4,
  cuma: 5,
  cumartesi: 6
};

function parseWeekday(value: unknown): number | null {
  const num = toInt(value);
  if (num !== null && num >= 0 && num <= 6) return num;
  if (typeof value === 'string') {
    const key = compactTr(value);
    if (key in WEEKDAY_MAP) return WEEKDAY_MAP[key]!;
  }
  return null;
}

function applyTimeArgs(clean: Record<string, unknown>, args: Record<string, unknown>): void {
  if (typeof args.period === 'string' && VALID_PERIODS.has(args.period)) clean.period = args.period;
  const daysAgo = toInt(args.daysAgo);
  if (daysAgo !== null && daysAgo >= 0 && daysAgo <= 365) clean.daysAgo = daysAgo;
  const lastDays = toInt(args.lastDays);
  if (lastDays !== null && lastDays >= 1 && lastDays <= 365) clean.lastDays = lastDays;
  if (typeof args.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(args.date.trim())) {
    clean.date = args.date.trim();
  }
  const weekday = parseWeekday(args.weekday);
  if (weekday !== null) clean.weekday = weekday;
}

export function mapToolCallToCommand(
  toolName: string,
  rawArgs: unknown,
  userContextText: string
): Record<string, unknown> | null {
  const args = rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
    ? (rawArgs as Record<string, unknown>)
    : {};

  if (toolName === 'reject_unsupported') return { action: 'unsupported' };
  if (toolName === 'list_groups') return { action: 'listGroups' };

  if (toolName === 'get_student_attendance') {
    const token = typeof args.studentToken === 'string' ? args.studentToken.trim() : '';
    if (!/^OGRENCI_\d+$/.test(token)) return null;
    const clean: Record<string, unknown> = { action: 'studentStatus', studentToken: token };
    applyTimeArgs(clean, args);
    return clean;
  }

  if (toolName !== 'get_attendance_report') return null;
  if (typeof args.action !== 'string' || !VALID_REPORT_ACTIONS.has(args.action)) return null;

  const clean: Record<string, unknown> = { action: args.action };
  applyTimeArgs(clean, args);
  if (typeof args.group === 'string' && args.group.trim() && args.group.trim().length <= 60) {
    const groupText = args.group.trim();
    const compactGroup = compactTr(groupText);
    if (compactGroup && compactTr(userContextText).includes(compactGroup)) {
      clean.group = groupText;
    }
  }
  return clean;
}
