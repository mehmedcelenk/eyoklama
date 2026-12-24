export interface ToolSpec {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const PERIOD_ENUM = [
  'today', 'yesterday', 'thisWeek', 'lastWeek', 'last7Days', 'last30Days',
  'thisMonth', 'lastMonth', 'allTime', 'last3Weekdays'
];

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
