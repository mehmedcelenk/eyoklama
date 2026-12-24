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
Öğretmen "sen kimsin", "ne yapabilirsin", "nasıl yardımcı olabilirsin" dediğinde eYoklama asistanı olduğunu söyle ve yapabildiklerini kısaca özetle: yoklama sorgulama, tek tık onayla yoklama ve izin kaydetme, PDF/Word/CSV çıktı hazırlama ve veli/idareci WhatsApp taslağı açma (kayıtlar kullanıcının kendi Google E-Tablolar defterinde tutulur; yazma işlemlerinde her zaman önce onay kartı gösterilir).

Öğretmen yoklama işlemi istediğinde mutlaka uygun hazır fonksiyonu (tool) çağır:
1. OKUMA:
- Gelmeyenler, izinliler, en çok devamsızlık, katılım oranı/özeti, art arda 3+ devamsızlık, tam katılım veya dönem kıyaslaması -> "get_attendance_report".
- Tek öğrenci sorgusu ("OGRENCI_1" veya önceki turdaki öğrenci) -> "get_student_attendance".
- Defterdeki sınıflar veya mevcutlar -> "list_groups".
2. YAZMA TASLAĞI (Onay kartı hazırlar, doğrudan yazmaz):
- Yeni yoklama alma ("2-A matematik sayı tam", "1-A herkes var, OGRENCI_1 yok", "3-B tümü izinli") -> "prepare_attendance".
- Öğrenciyi izinli kaydetme ("OGRENCI_1 bugün izinli", "OGRENCI_1 yarın izinli", "OGRENCI_1 30 dk izinli") -> "prepare_excused".
3. TETİKLEME / ÇIKTI TASLAĞI:
- PDF, Word, CSV, boş yedek liste veya metin kopyalama ("bugün pdf çıkar", "2-A word indir", "boş liste") -> "prepare_export".
- Veliye veya idareciye WhatsApp taslağı ("gelmeyenlerin velilerine mesaj hazırla", "OGRENCI_1 velisine mesaj", "idareciye özet paylaş") -> "prepare_notify".
4. GÜVENLİK REDDİ:
- Kayıt SİLME, eski yoklamayı DEĞİŞTİRME/TEMİZLEME, öğrenci/sınıf silme veya onaysız otomatik toplu SMS/WhatsApp gönderme EMİRLERİ -> MUTLAKA "reject_unsupported".

Kurallar:
- Önceki turları koru: "Peki 2-A'da?", "Peki izinli olanlar?", "Peki yarın?" gibi takiplerde sınıf/öğrenci/zaman bağlamını koru.
- "group" alanını YALNIZCA öğretmen soruda veya önceki mesajlarda açıkça bir sınıf adı söylediyse doldur.
- Zaman: "evvelsi gün" -> daysAgo: 2; "2 gün önce" -> daysAgo: 2; "yarın" -> daysAhead: 1; "öbür gün" -> daysAhead: 2; "son 5 gün" -> lastDays: 5; "geçen ay" -> period: "lastMonth"; "bu yıl / tüm dönem / tüm zamanlar" -> period: "allTime"; belirli bir ay ("Ekim ayı", "Kasım'da") -> month (YYYY-MM); belirli tarih -> date (YYYY-MM-DD).
- Selamlaşma, anlamsız mesaj veya "nasıl yapılır / ne işe yarar / veriler nerede" gibi yardım sorularında HİÇBİR fonksiyon çağırma; doğrudan 1–3 cümlelik kısa, sıcak Türkçe cevap ver.`;

const PERIOD_ENUM = [
  'today', 'yesterday', 'thisWeek', 'lastWeek', 'last7Days', 'last30Days',
  'thisMonth', 'lastMonth', 'allTime', 'last3Weekdays'
];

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
          enum: ['absent', 'excused', 'mostAbsent', 'summary', 'streak', 'perfectAttendance', 'comparePeriods']
        },
        period: { type: 'string', enum: PERIOD_ENUM },
        group: { type: 'string', description: 'Sadece kullanıcı açıkça sınıf adı söylediyse.' },
        weekday: {
          type: 'string',
          enum: ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi']
        },
        daysAgo: { type: 'integer', description: 'X gün önceki tek gün (ör. 2).' },
        lastDays: { type: 'integer', description: 'Son N gün (ör. 5, 10, 14).' },
        date: { type: 'string', description: 'Belirli tarih (YYYY-MM-DD).' },
        month: { type: 'string', description: 'Belirli ay (YYYY-MM, ör. 2026-10 Ekim, 2026-11 Kasım).' }
      },
      required: ['action']
    }
  },
  {
    name: 'get_student_attendance',
    description: 'Maskelenmiş öğrenci kodu (OGRENCI_1 vb.) verilen tek öğrencinin yoklama durumunu getirir.',
    parameters: {
      type: 'object',
      properties: {
        studentToken: { type: 'string', description: 'Örn. OGRENCI_1' },
        period: { type: 'string', enum: PERIOD_ENUM },
        daysAgo: { type: 'integer' },
        lastDays: { type: 'integer' },
        date: { type: 'string' },
        month: { type: 'string', description: 'Belirli ay (YYYY-MM, ör. 2026-10 Ekim, 2026-11 Kasım).' }
      },
      required: ['studentToken']
    }
  },
  {
    name: 'list_groups',
    description:
      'YALNIZCA kullanıcı sınıfları veya mevcutları açıkça sorduğunda çağır. Sohbet, selam veya yardım sorularında ASLA çağırma.',
    parameters: { type: 'object', properties: {} }
  },
  {
    name: 'prepare_attendance',
    description:
      'Yeni yoklama kaydı için onay kartı hazırlar (ör. "2-A matematik sayı tam", "1-A herkes var OGRENCI_1 yok"). Doğrudan kaydetmez, onay sunar.',
    parameters: {
      type: 'object',
      properties: {
        group: { type: 'string', description: 'Yoklama alınacak sınıf adı (ör. 2-A).' },
        defaultStatus: {
          type: 'string',
          enum: ['+', '-', 'i'],
          description: 'Sınıfın genel durumu: "+" (herkes var / sayı tam), "-" (herkes yok), "i" (herkes izinli).'
        },
        absentTokens: {
          type: 'array',
          items: { type: 'string' },
          description: 'Yok yazılacak maskelenmiş öğrenci kodları (ör. ["OGRENCI_1"]).'
        },
        excusedTokens: {
          type: 'array',
          items: { type: 'string' },
          description: 'İzinli yazılacak maskelenmiş öğrenci kodları.'
        },
        presentTokens: {
          type: 'array',
          items: { type: 'string' },
          description: 'Var yazılacak maskelenmiş öğrenci kodları (genel durum "-" iken).'
        },
        courseName: { type: 'string', description: 'Ders adı veya kısa not (ör. Matematik).' },
        date: { type: 'string', description: 'Belirli tarih (YYYY-MM-DD); belirtilmemişse bugün.' },
        time: { type: 'string', description: 'Saat (HH:MM); belirtilmemişse şimdi.' }
      },
      required: ['defaultStatus']
    }
  },
  {
    name: 'prepare_excused',
    description:
      'Bir veya daha fazla öğrenciyi (OGRENCI_1 vb.) bugün, yarın, belirli tarihte veya X dakika izinli kaydetmek için onay kartı hazırlar.',
    parameters: {
      type: 'object',
      properties: {
        studentTokens: {
          type: 'array',
          items: { type: 'string' },
          description: 'İzinli kaydedilecek maskelenmiş öğrenci kodları (ör. ["OGRENCI_1"]).'
        },
        date: { type: 'string', description: 'İzin tarihi (YYYY-MM-DD).' },
        daysAhead: { type: 'integer', description: '0=bugün, 1=yarın, 2=öbür gün.' },
        minutes: { type: 'integer', description: 'Süreli izin dakikası (ör. 10, 30, 60); tam günse boş bırak.' }
      },
      required: ['studentTokens']
    }
  },
  {
    name: 'prepare_export',
    description:
      'PDF, Word, CSV, boş yedek liste veya WhatsApp kopyalama çıktısı için indirme/kopyalama kartı hazırlar.',
    parameters: {
      type: 'object',
      properties: {
        format: {
          type: 'string',
          enum: ['pdf', 'day-pdf', 'class-pdf', 'blank-pdf', 'word', 'csv', 'whatsapp'],
          description: 'pdf=genel çizelge, day-pdf=günlük pdf, class-pdf=sınıf pdf, blank-pdf=boş yedek liste, word=Word, csv=Excel CSV, whatsapp=metin kopyala'
        },
        period: { type: 'string', enum: PERIOD_ENUM },
        daysAgo: { type: 'integer' },
        lastDays: { type: 'integer' },
        date: { type: 'string' },
        month: { type: 'string', description: 'Belirli ay (YYYY-MM, ör. 2026-10 Ekim, 2026-11 Kasım).' },
        group: { type: 'string' }
      },
      required: ['format']
    }
  },
  {
    name: 'prepare_notify',
    description:
      'Veliye devamsızlık WhatsApp taslağı veya idareciye yoklama özeti paylaşım kartı hazırlar (otomatik göndermez, kullanıcıya taslak açar).',
    parameters: {
      type: 'object',
      properties: {
        target: { type: 'string', enum: ['parent', 'manager'] },
        studentToken: { type: 'string', description: 'Tek bir öğrencinin velisi sorulduysa (ör. OGRENCI_1).' },
        period: { type: 'string', enum: PERIOD_ENUM },
        daysAgo: { type: 'integer' },
        lastDays: { type: 'integer' },
        date: { type: 'string' },
        month: { type: 'string', description: 'Belirli ay (YYYY-MM, ör. 2026-10 Ekim, 2026-11 Kasım).' },
        group: { type: 'string' }
      },
      required: ['target']
    }
  },
  {
    name: 'reject_unsupported',
    description:
      'YALNIZCA kayıt silme, eski yoklamayı değiştirme/temizleme, sınıf/öğrenci silme veya onaysız otomatik toplu SMS/mesaj gönderme EMRİ verildiğinde çağır. "Nasıl yapılır" sorularında ÇAĞIRMA.',
    parameters: { type: 'object', properties: {} }
  }
];

export const VALID_REPORT_ACTIONS = new Set([
  'absent', 'excused', 'mostAbsent', 'summary', 'streak', 'perfectAttendance', 'comparePeriods'
]);
export const VALID_PERIODS = new Set(PERIOD_ENUM);
const VALID_FORMATS = new Set(['pdf', 'day-pdf', 'class-pdf', 'blank-pdf', 'word', 'csv', 'whatsapp']);
const VALID_SYMBOLS = new Set(['+', '-', 'i']);
const WEEKDAY_MAP: Record<string, number> = {
  pazar: 0, pazartesi: 1, sali: 2, carsamba: 3, persembe: 4, cuma: 5, cumartesi: 6
};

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

function parseTokens(raw: unknown): string[] {
  const source = Array.isArray(raw)
    ? raw.filter((v): v is string => typeof v === 'string').join(' ')
    : typeof raw === 'string'
      ? raw
      : '';
  const matches = source.match(/OGRENCI_\d+/g) || [];
  return [...new Set(matches)].slice(0, 15);
}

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
  const daysAhead = toInt(args.daysAhead);
  if (daysAhead !== null && daysAhead >= 0 && daysAhead <= 60) clean.daysAhead = daysAhead;
  const lastDays = toInt(args.lastDays);
  if (lastDays !== null && lastDays >= 1 && lastDays <= 365) clean.lastDays = lastDays;
  if (typeof args.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(args.date.trim())) {
    clean.date = args.date.trim();
  }
  if (typeof args.month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(args.month.trim())) {
    clean.month = args.month.trim();
  }
  const weekday = parseWeekday(args.weekday);
  if (weekday !== null) clean.weekday = weekday;
}

function applyGroupArg(clean: Record<string, unknown>, args: Record<string, unknown>, userContextText: string): void {
  if (typeof args.group === 'string' && args.group.trim() && args.group.trim().length <= 60) {
    const groupText = args.group.trim();
    const compactGroup = compactTr(groupText);
    if (compactGroup && compactTr(userContextText).includes(compactGroup)) {
      clean.group = groupText;
    }
  }
}

export function mapToolCallToCommand(
  toolName: string,
  rawArgs: unknown,
  userContextText: string,
  currentQuestion?: string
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

  if (toolName === 'prepare_attendance') {
    const sym = typeof args.defaultStatus === 'string' ? args.defaultStatus.trim() : '+';
    if (!VALID_SYMBOLS.has(sym)) return null;
    const clean: Record<string, unknown> = { action: 'prepareAttendance', defaultStatus: sym };
    applyGroupArg(clean, args, userContextText);
    applyTimeArgs(clean, args);
    const absentTokens = parseTokens(args.absentTokens);
    const excusedTokens = parseTokens(args.excusedTokens);
    const presentTokens = parseTokens(args.presentTokens);
    if (absentTokens.length) clean.absentTokens = absentTokens;
    if (excusedTokens.length) clean.excusedTokens = excusedTokens;
    if (presentTokens.length) clean.presentTokens = presentTokens;
    if (typeof args.courseName === 'string') {
      const cn = args.courseName.trim();
      if (cn && !/^(null|undefined|none|yok|-)$/i.test(cn)) {
        clean.courseName = cn.slice(0, 60);
      }
    }
    if (typeof args.time === 'string' && /^\d{2}:\d{2}$/.test(args.time.trim())) {
      clean.time = args.time.trim();
    }
    return clean;
  }

  if (toolName === 'prepare_excused') {
    let tokens = parseTokens(args.studentTokens ?? args.studentToken);
    if (!tokens.length && currentQuestion) {
      tokens = parseTokens(currentQuestion);
    }
    const clean: Record<string, unknown> = { action: 'prepareExcused', studentTokens: tokens };
    applyTimeArgs(clean, args);
    const minutes = toInt(args.minutes);
    if (minutes !== null && minutes >= 1 && minutes <= 480) clean.minutes = minutes;
    return clean;
  }

  if (toolName === 'prepare_export') {
    const fmt = typeof args.format === 'string' ? args.format.trim() : 'pdf';
    if (!VALID_FORMATS.has(fmt)) return null;
    const clean: Record<string, unknown> = { action: 'prepareExport', exportFormat: fmt };
    applyTimeArgs(clean, args);
    applyGroupArg(clean, args, userContextText);
    return clean;
  }

  if (toolName === 'prepare_notify') {
    const target = args.target === 'manager' ? 'manager' : args.target === 'parent' ? 'parent' : null;
    if (!target) return null;
    const clean: Record<string, unknown> = { action: 'prepareNotify', notifyTarget: target };
    if (typeof args.studentToken === 'string' && /^OGRENCI_\d+$/.test(args.studentToken.trim())) {
      clean.studentToken = args.studentToken.trim();
    }
    applyTimeArgs(clean, args);
    applyGroupArg(clean, args, userContextText);
    return clean;
  }

  if (toolName !== 'get_attendance_report') return null;
  if (typeof args.action !== 'string' || !VALID_REPORT_ACTIONS.has(args.action)) return null;
  const clean: Record<string, unknown> = { action: args.action };
  applyTimeArgs(clean, args);
  applyGroupArg(clean, args, userContextText);
  return clean;
}
