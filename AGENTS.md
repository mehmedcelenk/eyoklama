# AGENTS.md — Constitution & Engineering Guidelines for AI Agents

> **Project:** eYoklama (v4.0 — Thin Operator & Reporting Architecture)  
> **Architecture:** Vibecoding-Safe Native DOM PWA + Google Drive (`drive.file`) & Protected Matrix Google Sheets  
> **Canonical Product Plan:** Read `PLAN.md` before any Phase 2 work.  
> **Status:** Strictly Enforced Constitution

---

## Saha testi bağlamı

Proje sahibi bir kursta hem idari personel hem öğretmen olarak çalışıyor. Geliştirme sırasında her iki iş akışını da yerinde, kısa sürede deneyebilir. Gerektiğinde beklenen sonucu açık, kısa saha testleri öner. Bu imkân gerçek öğrenci verilerine erişme, canlı defteri değiştirme veya velilere mesaj gönderme izni vermez. Denemelerde örnek veri ve test hesapları kullan.

## Birlikte çalışma

- Kullanıcının sorusundan bir teknik kavramın açıklanması gerektiği anlaşılıyorsa kısa, gündelik Türkçeyle anlat. Bir seferde tek fikir ve gerekirse bu projeden küçük bir örnek ver. Bildiği konuları tekrarlama, bilgisini küçümseme.
- PLAN.md görev dizinidir. İlgili adımı ve gerekiyorsa docs/technical-reference.md içindeki ilgili bölümü oku. Planı konuşmak uygulama izni değildir. Kodu veya dosyaları değiştirmeden önce kullanıcının o iş için açık onayını gözet.

## Okunabilirlik ve değişiklik sınırları

- Tek kişinin sürdürebileceği tek ürün geliştir. Her kararda “50 kurum kullanırsa aynı sürümle, kurum başına ayrı kod, kurulum veya düzenli elle müdahale olmadan çalışır mı?” diye değerlendir. Kuruma özel dallar açma. Ortak işlemleri bütün arayüzlerde yeniden kullan. Yeni bir bağımlılık veya sürekli destek yükü gerekiyorsa maliyetini uygulamadan önce belirt.
- Öncelik sırası güvenlik ve veri bütünlüğü, insanın kodu kolay anlaması, kullanıcı deneyimi, bakım kolaylığı, mevcut araçların kullanımı, performans ve kodun kısalığıdır.
- Ana akış yukarıdan aşağıya okunur. Günlük İngilizce fiiller ve açık adlar seç. Kısa, akılda kalan adlar anlamı korusun. Teknik sözleşmelerde standart terimleri koru.
- Kullanıcının en rahat okuduğu örnek `sendReport(absent, teacher, date)`. Fiili ve girdileri kısa, anlamlı adlarla göster. Tek harfi yalnız çok kısa, anlamı hemen belli olan yerel ifadelerde kullan. Kısaltmak için açıklığı feda etme.
- Esnek hedefler (TypeScript) — küçük yardımcı 5–15, normal fonksiyon 10–30, ana akış 15–40, dosya çoğunlukla 80–150 satır. Alt sınırlar doldurulacak kota değildir. 150'yi geçince sorumlulukları gözden geçir. Sırf sayıyı tutturmak için bölme veya satırları sıkıştırma. Bir işlemi izlemek için açılan dosya sayısına da bak. 280 satır ön kontrolü ve 350 satır üst sınırı geçerlidir.
- Basit erken çıkışlarda `if (student.isDeleted) continue;` biçimini tercih et. Birden çok işlemde, iç içe koşullarda ve else dallarında süslü parantez kullan.
- Klasör, dosya, fonksiyon ve değişkenlerde mümkünse başlangıç düzeyi İngilizce kullan. İşlem adları eylemi açıkça söylesin (loadBook, saveList, signOut). Hafif mizah ancak anlamı bozmuyorsa uygundur. signOut yerine getOut gibi belirsiz adlar seçme. Teknik terimleri ve dış sözleşmeleri koru.
- Tek özelliğe ait yardımcıları o özelliğin yanında tut. Gerçekten ortak kullanılan bağımsız işleri shared altında topla.
- Birlikte değişen kodu yakın tut. İsteğe bağlı özelliğin ayrıntılarını ana akışa yayma. Örneğin çıktı hatası kaydedilen yoklamayı geri almamalı. İzin veya kayıt doğrulanamıyorsa başarı gösterme.
- Overengineering’den kaçın. Önce mevcut basit fonksiyonu kullan. Tek kullanım için yeni servis, paket veya genel altyapı kurma. Ana akış kadar yardımcı fonksiyonlar da kolay okunmalı.
- Bugün gerekmeyen eklenti sistemi ve soyutlama katmanları kurma. Bir özelliği kaldırırken eski defterleri ve kullanıcı kayıtlarını koru.
- Mevcut tasarım kararlarını koru. Sağ üst menüde yalnızca aynı boyut ve çizgi stilinde SVG simgeleri kullan. Düğme adını aria-label ve title ile ver.
- Her ekranda bir ana niyet sun. Ayrıntıları seçimden sonra göster. Geri dönüşte girişleri koru ve hangi defterde olduğunu göster. Tek seçenek varsa gereksiz adımı atla.
- Her değişiklikte rehber yazma. Akışın giriş noktası veya veri sahipliği değişirse ilgili kısa açıklamayı aynı değişiklikte güncelle. Ayrı dosyalarda yinelenen işleyiş tarifleri tutma.

### Çocuk hikâyesi gibi okunabilen kod

Bir insan kodu yukarıdan aşağıya okuduğunda ne olduğunu anlayabilsin. Ayrıntıya girdiğinde de aynı sadelikle karşılaşsın. Aşağıdaki örnekler okuma biçimini gösterir.

```ts
function startLesson() {
  openClass();
  showStudents();
  takeAttendance();
}
```

Bu ilkeyi yardımcı fonksiyonlarda, koşullarda ve döngülerde de uygula. Basit bir işi tek satırda anlatabiliyorsan olduğu yerde bırak. Örneğin yalnızca `student.name` döndüren bir `getName(student)` işimizi kolaylaştırmaz. Yardımcı fonksiyon, ancak adı amacı açıklıyorsa veya iç içe akışı sadeleştiriyorsa yararlıdır. Birlikte okunan küçük işlevler aynı dosyada kalabilir.

### Beklemeyi ve başarısızlığı görünür tut

Sınıfın açılması zaman alıyorsa ve sonuç gelmeden yoklama başlatılamıyorsa bu bağımlılığı kodda göster. Bu örnekte sınıf seçilemediğinde `openClass()` boş sonuç döndürüyor.

```ts
async function startLesson() {
  const group = await openClass();
  if (!group) return;

  showStudents(group);
  takeAttendance(group);
}

function showStudents(group: NotebookGroup) {
  for (const student of group.students) {
    if (student.status !== 'aktif') continue;
    const row = makeRow(student);
    addToList(row);
  }
}
```

`await` sonucu bekler. `return` bu işlemi bitirir. `continue` yalnız o öğrenciyi atlar. Kullanıcı seçimi iptal ettiğinde sessizce geri dönülebilir. Bağlantı veya izin hatasında neyin tamamlanamadığını bildir. Kod kısa görünsün diye hatayı yutma, doğrulanmamış kaydı başarılı gösterme.

## Arayüz tutarlılığı — önce mevcut örneği bul

- Yeni bir ekran, menü veya kontrol eklemeden önce aynı işi yapan mevcut ekranı ve onu üreten fonksiyonu bul. Mevcut HTML üreticisini, CSS sınıflarını ve davranışı yeniden kullan. Gerekirse ortak kısmı tek bir fonksiyona çıkar.
- Aynı amaç için ikinci bir tasarım üretme. Satır yüksekliği, hizalama, boşluk, ikon, renk, köşe, onay ve geri davranışı mevcut örnekle aynı kalsın. Sadece yeni yerleşimin gerektirdiği kuralları ekle.
- Arama sonuçlarında mevcut işlem satırlarını ve sınıf kartlarını kullan. Yeni bir işlem menüsü tasarlama. Bitirmeden önce referans ekranla dar telefon ve masaüstü görünümünü karşılaştır.

## 0. Autonomous Execution Directive (The Agent Contract)

Whenever the user gives ANY task, feature request, or bug fix:
1. **Never wait for manual prompt priming:** The agent has full awareness of `PLAN.md`, `.agents/rules/architecture.md`, and `.agents/rules/state.md`.
2. **Implicit Execution Pipeline:** Every task must automatically run through:
   - **Step 1 (Scope & State Mapping):** Identify which domain slice (`session`, `notebooks`, `exports`) is affected according to `.agents/rules/state.md` and `src/data/models/types.ts`.
   - **Step 2 (Thin-Architecture Guard):** Do NOT reintroduce Supabase, SQL, Google Classroom, Cloudflare Worker/KV, Google Forms, Apps Script, custom PIN/password auth, UI role separation (`admin`/`teacher`), unfinished-draft resume cards, or in-app history editing.
   - **Step 3 (Line-Limit Pre-Check):** Check target file line counts (`src/`). If a file will reach $\ge 280$ lines, extract a cohesive sub-module before adding lines.
   - **Step 4 (Implementation):** Implement with Native DOM (zero frameworks, zero inline handlers, clean `data-action` event delegation, Dark Mode only).
   - **Step 5 (Automated Verification Gate):** Always run `npm run check:arch`, `npm run check:types`, `npm run test`, and `npm run build` before declaring completion.
3. **Preserve Integrity:** Never introduce `any`, never skip test assertions, and never bypass architectural gates.

---

## 1. Prime Directives (The Absolute Invariants)

### 1.1. The 350-Line Limit
- **Rule:** No source file (`.ts`, `.js`, `.css`) in `src/` may exceed **350 lines of code**.
- **Enforcement:** `npm run check:arch` checks line counts automatically.
- **Remediation:** Extract cohesive sub-modules (`*-actions.ts`, `*-view.ts`, `shared/` helpers) around ~280 lines. Never disable or bypass this rule.

### 1.2. Strict 4-Tier Layer Isolation (Unidirectional Dependency Flow)
Imports must flow strictly downwards:

```
[ Tier 3: app ]       -> Router, Shell, 3-Slice Store, Top-Bar, Bootstrap
      ↓
[ Tier 2: features ]  -> Auth (Google Sign-In), Attendance & Setup, Exports (PDF/CSV/Word/Clipboard), Settings
      ↓
[ Tier 1: data ]      -> Google APIs (GIS Auth, Picker, Sheets, Drive Share/Discovery), Storage, types.ts
      ↓
[ Tier 0: shared ]    -> Sanitization, Formatters, Date, Attendance Filter, PDF Loader, Toast
```

- `shared/` must NEVER import from `data/`, `features/`, or `app/`.
- `data/` may only import from `shared/`.
- `features/` may import from `data/` and `shared/`, NEVER from `app/` or sibling features directly.
- Circular dependencies are strictly prohibited (verified by `scripts/check-architecture.mjs`).

### 1.3. Native DOM & Zero Inline Event Handlers
- **No Frameworks:** Pure TypeScript manipulating the Native DOM. Do not add React, Vue, Svelte, etc.
- **Zero Inline Event Handlers:** Do NOT use `onclick="..."`, `onchange="..."`, or any `on*` attributes in `index.html` or generated HTML templates.
- **Event Delegation:** Use `addEventListener` and centralized `data-action` delegation in `src/app/shell.ts`.

### 1.4. UX & Mağara Adamı Sadeliği Kuralı (Zorunlu Tasarım İlkeleri)
- **Tek Ekran = Tek İş / Tek Karar:** Her ekran tek bir karar veya bilgi ister; iki farklı konuyu aynı ekrana sıkıştırma.
- **İlerleten Kartlarda Tik/Checkbox Yok:** Tıklayınca doğrudan sonraki adıma geçen kartlarda yuvarlak radio/checkbox veya `✓` tiki koyma; yalnızca ince `›` oku veya temiz kart yüzeyi kullan.
- **Seçilen Öğeyi Tekrar Seçtirme:** Önceki adımda seçilen sütun veya seçenek sonraki adımda listeden çıkarılır (ör. Ad için seçilen sütun Soyad ve Etiket adımlarında gösterilmez).
- **Boş ve Yönlendirici Başlangıç:** Çok adımlı seçim ekranları (ör. satır aralığı) otomatik tümünü seçmez; boş başlar, canlı adım yönlendirmesi (`1. Adım → 2. Adım → ✓`) ile ilerletir ve seçim tamamlanmadan `Devam Et` pasif kalır.
- **Sıfır Teknik Jargon:** Teknik Google Drive/Sheets terimleri (`Düzenleyen`, `Görüntüleyici`, `Paylaş`, `A1:Z200`, `matris`, `metadata`, `sync`) yerine gündelik Türkçe kullan (`Yoklama Alabilir`, `Sadece İzleyebilir`, `Hocayı Ekle`, `Satır X → Y`).
- **iOS Ayarlar Şıklığı:** Ana ekranlarda açık form/input yığını bulundurma; gruplanmış liste satırları (`›`), sade iOS toggle switch’ler, bol nefes alan boşluk, yumuşak köşeler (`12px–16px`) ve sade Dark Mode yüzeyler kullan.
- **Evrensel Floating Topbar & Tek Geri Kuralı:** Üst bar iki ayrık cam kapsülden oluşur: sol kapsül ana ekranda logo + `eYoklama`, herhangi bir alt ekranda `<` + aktif ekran/ders adını gösterir; sağ kapsül her zaman 3 ikonlu ana menüyü (`Yoklamalar`, `Çıktı Al`, `Ayarlar`) taşır. Tüm geri dönüşler tek kaynaklı olarak `src/app/top-bar.ts` üzerinden yönetilir; alt ekranların içine dağınık `← Geri` butonları eklenmez.

---

## 2. Locked-In Product & Architecture Decisions (Summary of `PLAN.md`)

1. **Zero Custom Backend · Zero Classroom · Zero Sensitive Scopes:**
   - Single **"Google ile Giriş Yap"** button.
   - OAuth Scopes: ONLY `openid email profile` + `https://www.googleapis.com/auth/drive.file` (+ Google Picker using `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_API_KEY`, `VITE_GOOGLE_APP_ID`).
   - Live domain: `https://eyoklama.hiyel.studio` (dev: `http://localhost:5173`).
   - Cross-device notebook recovery via Drive `files.list` matching `appProperties: { eyoklama: 'true' }`.
2. **Two-File Isolation Principle:**
   - **Source Sheet (Optional):** Institution's existing Google Sheet (or `.xlsx` auto-converted via Drive `files.copy` without modifying original). Read-only; never shared with teachers.
   - **eYoklama Sheet (`eYoklama — [Ad]`):** Clean, separate, protected Matrix Google Sheet created by eYoklama; only this file is shared with teachers (`Düzenleyen`) or read-only staff (`Görüntüleyici`).
   - Also supports creating a notebook from scratch (manual single entry or pasted list).
3. **Protected Matrix Google Sheet Schema:**
   - **Tab 1 (`Öğrenci Özeti`):** Read-only 6-column live summary (`ÖğrenciNo | İsim | Güncel Grup | Toplam + | Toplam - | Toplam i`) powered by native Sheets `COUNTIF` formulas across tabs.
   - **Attendance Tabs (1 Tab per Attendance Group / Yoklama):** Tagged with invisible `DeveloperMetadata` (`yoklamaId`).
     - **Col A (Hidden & Protected):** Mandatory unique `ÖğrenciNo`.
     - **Col B (Frozen):** `İsimler`.
     - **Col C (Hidden & Protected):** `Durum` (`aktif` / `pasif` — transferred/removed students stay in old tab as `pasif` in muted gray so history is never deleted, hidden from taking-attendance UI, start `aktif` in new tab with the same `ÖğrenciNo`, and reactivate in-place if they return).
     - **Cols D+ (Row 1 Header):** Session timestamp including year + optional course name (`22.11.2026 · 09:15 · Matematik`, teacher in cell note). Auto-expands columns (`+50` via `appendDimension`) before hitting the default 26-column limit and reapplies strict `+`/`-`/`i` dropdown + conditional formatting.
   - **Hidden Tab (`_eYoklamaMeta`):** Stores notebook metadata, source sheet ID, column mappings, sort preference, and course tags.
4. **Setup Wizard & Controlled Diff Update:**
   - Two explanatory entry cards: **`+ Yoklama Oluştur`** and **`+ Yoklama Bağla`** (opens filtered Google Picker in "Shared with me" with `eYoklama` query).
   - Setup supports visual range selection (**Start cell → End cell**, auto-including new bottom rows), mandatory `ÖğrenciNo`, optional legacy history column + symbol mapping (`+`/`-`/`i`), sort preference, and auto Drive sharing (`Düzenleyen` / `Görüntüleyici`).
   - **Manual Diff Update Only:** Never auto-mutates rosters silently. Validates errors (missing columns, empty/duplicate `ÖğrenciNo`, bulk loss), displays itemized checkboxes for individual/bulk approval, and exposes `Sütun Değiştir`, `Sütun Ekle`, and `Tek Seferlik Öğrenci Ekle`.
5. **Attendance Taking & Exports (3 Screens):**
   - Screens: **1. Yoklamalar** (multi-notebook switcher, starred `★` classes on top, substitute access to all groups), **2. Çıktı Al**, **3. Ayarlar** (adapts cleanly to `ownedByMe` / `canEdit` from Drive API).
   - **Tap Cycle:** Default **`-` (Absent)** → 1st tap **`+` (Present)** → 2nd/double tap **`i` (Excused)** → 3rd tap **`-`**. Includes **"Tümünü Var (+)" / "Tümünü Sıfırla (-)"**, quick search, editable date-time (default now), optional course/note, double-submit lock + 3-min duplicate guard, `401` token-refresh-and-save protection, and online-only save with pre-retry verification (no new offline queueing; legacy pending items are recovered only for the verified matching account).
   - **Post-Save Mini Bar & `Çıktı Al` Tab:** Preserved `src/features/history/` export engine (Class PDF, Day PDF, Master Matrix PDF, Blank Backup PDF, Excel CSV, Word `.doc`, WhatsApp Clipboard). Past reports include `pasif` students who have records in the date range; Blank Backup PDF includes ONLY `aktif` students. Corrections happen in Google Sheets via **"Google Sheet'te Aç"**.

---

## 3. Verification Gate

Every task must pass before completion:
```bash
npm run check:arch && npm run check:types && npm run test && npm run build
```
