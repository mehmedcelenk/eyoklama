# 05 · Türkçe asistan

**Amaç** · “Bu hafta en çok kim gelmedi?” sorusuna örnek defterden doğrulanabilir bir yanıt almak.

İlk deneme yalnızca okur. Öğrenci kaydını değiştirmez, mesaj göndermez.

**Bittiğini nasıl anlayacağız?** Yanıt kayıtlarla uyuşuyor. Belirsiz soruda açıklama isteniyor. Bilinmeyen işlem reddediliyor. Model kapalıyken klasik akış çalışıyor. Modeli taklit eden testlerle gerçek model denemesini ayrı raporla.

**Ne zaman durmalı?** Model, maliyet ve veri sınırı onaylı değilse yalnız seçenekleri sun. Gerçek defter, yazma ve fotoğraf aktarımını bu ilk denemeye katma.

**Fotoğraftan aktarım için sonraki karar** · AI okuyamadığı hücreyi tahmin ederek doldurmamalı. İşaret belirsizse kullanıcıya sorulmalı. Bu iş ilk LLM denemesinin dışında.

<details>
<summary>AGY için uygulama ayrıntıları · Neon Medium</summary>

Model kimliği `gemini-4-neon-medium`

### Nereden başlamalı?

[home-search.ts](../src/app/home-search.ts) · [demo-questions.ts](../src/features/ask/demo-questions.ts) · [demo-book.ts](../src/app/demo-book.ts) · [demo-questions.test.ts](../tests/unit/demo-questions.test.ts)

Örnek soru → doğrulanmış komut → örnek defterde hesap → ekranda tarih ve sonuç. Mevcut demoAnswer davranışını karşılaştırma için koru.

### İlk örnek · Yalnız izin verilen komutu kabul et

```ts
function isWeeklyAbsenceQuery(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const fields = Object.keys(value);
  return fields.length === 2
    && 'action' in value && value.action === 'mostAbsent'
    && 'period' in value && value.period === 'thisWeek';
}
```

Örnek yalnız ilk sorunun ayrıştırılmış JSON çıktısı içindir. Sağlayıcı şemasında iki alan da zorunlu, fazladan alan yasak. Metin, bozuk JSON, beklenmeyen eylem veya ek parametrede işlem çalıştırma. Belirsiz isteği zorla bu komuta dönüştürme. Modelden gelen işlev adını doğrudan çağırma.

[Haftalık özet](../src/features/history/admin-weekly-report.ts) ve [tarih yardımcılarını](../src/shared/date.ts) incele. Özellikler arası doğrudan import yapma. Örnek hesapta pazartesiden bugüne İstanbul saatini kullan. Öğrenci numarasına göre her yok yazılan dersi bir kez say. İzinliler hariç. İki kişi üçer ders kaçırdıysa ikisini de göster. Kayıt yok ile kayıt var ama devamsız yok durumlarını ayır.

### İleride fotoğraf aktarımı

```ts
type ReviewedMark = '+' | '-' | 'i' | null;
```

`null` inceleme bekliyor demektir. Boş veya belirsiz hücreyi otomatik olarak eksiye çevirme. Satır, tarih ve öğrenci eşleşmesini kullanıcı doğrulamadan yazma. Bir hücrenin okunamadığı örnekte hiçbir kaydın değişmediğini sına.

### Uygulama sınırları


İlk deneme için “Bu hafta en çok kim gelmedi?” sorusunu seç. Beklenen sonucu örnek kayıtlardan hesapla. Modelin önerdiği işlemi ve dönemi doğrula. Eşitlik, boş dönem ve izinli öğrenci örneklerini sına. Diğer örnekleri ayrı kapsam olarak tut.

**Function Calling and Strict Mode w/ LLM.** Uygulama öncesi kullanıcıyı uyar. Model, maliyet, veri sınırı ve mimariyi kararlaştır. Model yalnız izinli işlem önerir. Parametreleri, yetkiyi, kişiyi ve zamanı uygulama doğrular. İlk deneme örnek defterde. Gerçek defterlerde önce salt okuma, ardından açık önizleme ve onayla izin veya yoklama kaydı. AI kapalıysa klasik menü çalışır. İki sınıflandırıcıyı paralel sürdürme.

AI örnekleri · Haftanın en çok gelmeyenleri, izinliler hariç oran, haftalık özet, son üç pazartesi, aya göre artış, art arda dört ders, son iki hafta için veli taslağı. Ders/gün ayrımını ve eksik veriyi göster. “Emin şimdi 10 dakikalığına izinli” için gerekirse kişi seçtir, defter ve saatleri onaylat.

Önce LLM kullanım kararını konuş. Örnek defterde tutarlı sonuç, belirsizlikte soru, yetkisiz işlem reddi ve model yokken klasik kullanım testleri yap. Öğrenci verilerini harici modele gönderme. Ses için klavye mikrofonu yeterli.

İlerisi için ayrı karar · **Eski yoklamaları yükle.** İleride Plus için Profil’den aç. Fotoğrafta isim, tarih, sütun ve var/yok/izinli işaretlerini eşleştir. Okunamayanları boş bırak. Önizleme, düzeltme ve onay olmadan yazma. Mevcut dosyadan aktarımı ücretsiz tut.

</details>

## Uygulama raporu

Henüz uygulanmadı.

### 2026-12-22 · Karar öncesi inceleme ve seçenekler

- **Tarih ve durum:** `2026-12-22` · **Durduruldu (Karar bekleniyor).** Model, maliyet ve veri sınırı onaylı olmadığı için durma koşuluna uyuldu; harici çağrı ve kod değişikliği yapılmadı.
- **Değişen dosyalar:** Yalnızca `plan/05-asistan.md` (`Uygulama raporu`). `src/` ve `tests/` değiştirilmedi.
- **Kod karşılaştırması ve kabul ölçütü kanıtı:** `src/app/home-search.ts` yalnız örnek defterde (`local-report-sample`) yerel trigram `demoAnswer` (`src/features/ask/demo-questions.ts`) çağırıyor; klasik akış model olmadan çalışıyor. Eksikler: strict JSON doğrulayıcı (`isWeeklyAbsenceQuery`) yok; `demo-questions.ts` `entry.studentId` yerine `entry.firstName` ile sayıyor ve “kayıt var, devamsız yok” durumunu “kayıt yok”tan ayırmıyor; taklit/gerçek LLM kanıtı henüz yok.
- **Model ve mimari seçenekleri (Öneri: A):** **(A · Önerilen)** Küçük/hızlı strict-JSON bulut modeli (ör. Gemini Flash-Lite/Flash veya GPT-4o-mini) + ince sunucu proxy'si (API anahtarı istemciye konmaz; model yalnız komut önerir, hesaplama istemcide yapılır). **(B)** Tarayıcı içi yerel model (büyük indirme, mobil tarayıcı ve Türkçe tutarlılığı zayıf). **(C)** Büyük bulut modeli (2 alanlı komut çıkarımı için gereksiz maliyet ve gecikme).
- **Maliyet ve veri sınırı seçenekleri (Öneri: Zero-PII + sert tavan):** **(Veri · Önerilen)** Modele yalnız soru metni (≤160 karakter) ve izinli şema gider; öğrenci adı/no ve yoklama kayıtları **asla** harici modele gönderilmez (fotoğraf aktarımı ayrı onayda kalır). **(Maliyet · Önerilen)** ~200–300 token/soru; düşük aylık bütçe tavanı + kullanıcı başı günlük limit, kota/hata halinde klasik menüye kesintisiz düşüş.
- **Yapılan ve yapılmayan testler:** Yapılan: `home-search.ts`, `demo-questions.ts`, `demo-book.ts`, `demo-questions.test.ts`, `admin-weekly-report.ts`, `date.ts` ve `types.ts` kod/şema incelemesi. Yapılmayan: Kod değişmediği için dört doğrulama komutu (`check:arch`, `check:types`, `test`, `build`), taklit model birim testleri ve gerçek model denemesi çalıştırılmadı.
- **Kalan riskler:** Proxy olmadan API anahtarı sızar; aynı adlı öğrencilerde `studentId` yerine `firstName` gruplaması yanlış sayım üretir; `admin-weekly-report.ts` yerel saat kullanırken yeni haftalık hesap `Europe/Istanbul` saatini kullanmalıdır.
- **Sonraki tek adım:** Model/proxy (A), maliyet limiti ve Zero-PII veri sınırının onaylanması; ardından örnek defterde `isWeeklyAbsenceQuery` + yerel haftalık hesap + taklit model testlerinin uygulanması.

### 2026-12-22 · 2. tur · Kod karşılaştırması, PII ve mimari sınır raporu

- **Tarih ve durum:** `2026-12-22` · **Durduruldu (2. tur · karar bekleniyor).** Model, maliyet ve veri sınırı onaysız olduğu için durma koşuluna uyuldu; harici çağrı yapılmadı, yalnızca rapor ve plan güncellendi.
- **Değişen dosyalar:** `plan/05-asistan.md` (2. tur raporu) ve `PLAN.md` (`05` durum satırı). `src/`, `tests/` ve diğer kullanıcı değişikliklerine dokunulmadı.
- **Gerçek kod karşılaştırması:** `src/app/home-search.ts` yalnız `local-report-sample` defterinde, sonuç boşsa ve boşluk varsa her tuş vuruşunda (`input`) senkron `demoAnswer` çağırıyor ve etikette `"Yerel AI"` yazıyor (`PLAN.md` yerel prototipin LLM olmadığını belirtir; dış LLM tuş vuruşuyla değil açık gönderimle çalışmalı). `src/features/ask/demo-questions.ts` `isWeeklyAbsenceQuery` içermiyor; `matrix-history-bridge.ts` `firstName` içine `studentNo · fullName` yazdığı için örnek defterde tesadüfen doğru gruplasa da `entry.studentId` yerine `entry.firstName` kullanıyor ve “kayıt var, devamsız yok” durumunda `En çok gelmeyenler · 0 öğrenci` döndürüyor. `demo-questions.ts` `todayKey()` (`Europe/Istanbul`) + UTC pazartesi hesabı kullanırken `src/features/history/admin-weekly-report.ts` cihaz yerel saatini kullanıyor ve `excused` kayıtlarını paydaya katıyor.
- **Kabul ölçütü kanıtı:** Model kapalıyken klasik arama/menü akışı çalışıyor (`home-search.ts`, `tests/e2e/home-search.spec.ts`). `tests/unit/demo-questions.test.ts` yalnız örnek başlık ve reddetme kontrollerini sınar; strict JSON doğrulayıcı (`isWeeklyAbsenceQuery`), `studentId` bazlı eşitlik/boş hafta/devamsızsız hafta/izinli-hariç testleri, taklit model testleri ve gerçek model denemesi henüz yok.
- **Ham soru PII riski ve veri sınırı:** 1. turdaki “Zero-PII” iddiası eksikti; öğretmenin yazdığı ham soru metni öğrenci adı/no, telefon veya izin notu gibi kişisel veri içerebilir (*“Emin şimdi 10 dakikalığına izinli”*). Seçenekler: **(V1 · Önerilen)** Gönderim öncesi istemcide PII maskeleme/engelleme (defterdeki ad/no/telefon kalıplarını yer tutucuya çevirme veya PII tespitinde dış modele hiç göndermeme) + sağlayıcıda sıfır saklama/eğitim dışı politika + kullanıcı uyarısı; **(V2)** İlk denemede yalnız anonim sabit sorular; **(V3 · Önerilmez)** Ham soruyu doğrudan dış modele göndermek.
- **Mevcut mimari kısıtları ve model/maliyet seçenekleri:** Uygulama bugün sunucusuz statik PWA (`AGENTS.md`, `vite.config.ts`); ücretsiz sürüm Plus hizmetlerine bağımlı olamaz (`PLAN.md`) ve `VITE_*` istemci ortamına API anahtarı konamaz. Bulut modeli için Plus’a özel ince bir proxy (ayrı bakım/kimlik/kota maliyeti ve SW `NetworkOnly` kuralı) gerekir. 4 katman kuralı (`scripts/check-architecture.mjs`) gereği `features/ask` → `features/history` import edemez: ortak İstanbul hafta hesabı `src/shared/date.ts`, proxy çağrısı `src/data/`, strict doğrulama ve yerel hesap `src/features/ask/`, açık gönderim arayüzü `src/app/home-search.ts` katmanında kalmalı (≤280/350 satır, paralel iki sınıflandırıcı sürdürülmemeli). Model/maliyet: **(A · Önerilen)** Küçük strict-JSON bulut modeli + Plus proxy + düşük aylık/günlük tavan + klasik menüye kesintisiz düşüş; **(B)** Tarayıcı içi yerel model (ağır indirme, mobil/Türkçe zayıf); **(C)** Büyük bulut modeli (gereksiz maliyet/gecikme).
- **Yapılan ve yapılmayan testler:** Yapılan: `home-search.ts`, `shell.ts`, `demo-questions.ts`, `demo-book.ts`, `matrix-history-bridge.ts`, `admin-weekly-report.ts`, `date.ts`, `types.ts`, `plus.ts`, `vite.config.ts`, `scripts/check-architecture.mjs`, `demo-questions.test.ts` ve `home-search.spec.ts` salt-okunur kod karşılaştırması. Yapılmayan: Kod değişmediği için dört kontrol (`check:arch`, `check:types`, `test`, `build`), E2E, taklit model birim testleri ve gerçek model denemesi çalıştırılmadı.
- **Kalan riskler ve sonraki tek adım:** Riskler: Ham sorudan PII sızıntısı, statik PWA’ya yeni Plus proxy bakım/güvenlik yükü, tuş vuruşunda LLM tetikleme hatası, `firstName` gruplaması ve paralel sınıflandırıcı borcu. **Sonraki tek adım:** Model/proxy (A), maliyet tavanı ve PII kuralı (V1) onaylandığında önce harici çağrısız `isWeeklyAbsenceQuery` + İstanbul hafta hesabı + taklit model testlerini uygulayıp doğrulamak, ardından tek onaylı gerçek model denemesini ayrı raporlamak.

### Yerel uygulama

- Plus örnek defterinde açık gönderimle yerel asistan çalışıyor. Haftalık komut yalnız izinli eylem ve dönemi kabul ediyor. İstanbul tarihine göre kayıtları öğrenci kimliğiyle sayıyor. Örnekler eşitlik, izin, kayıtsız hafta ve devamsızsız hafta kontrollerini kapsıyor.
- Harici model ve gerçek öğrenci verisi için sağlayıcı, bütçe ve mimari kararı açık.

### Güncel örnek defter doğrulaması

- Haftalık soru yalnız izinli dönem ve eylemle çalışıyor. Öğrenciler adla birleştirilmiyor. İzinli durum devamsızlık sayısına katılmıyor. Bu davranış örnek kayıtlarla sınandı.
- Harici sağlayıcı için test sunucusu yalnız sabit, anonim soruyu gönderiyor. Yanıtın şeması ve kota denetleniyor. Taklit sağlayıcıyla geçerli sonuç, yetkisiz defter ve izin verilmeyen eylem testi geçti. Klasik arama ile örnek asistan tarayıcıda doğrulandı.
- Gerçek sağlayıcı modeli ve anahtarı tanımlı olmadığı için dış API denemesi açık. Fotoğraf aktarımı ürün planında ileriye bırakılmış durumda.

## Yeni konuşmaya başlangıç promptu

> AGENTS.md, PLAN.md ve plan/05-asistan.md dosyasını oku. “Nereden başlamalı?” bölümündeki akışı ve örnekleri gerçek kodla karşılaştır. Kabul ölçütünü doğrula, durma noktasına uy. Açıkça onaylanan kapsamı uygula. Onay yoksa önce kapsamı ve riskleri bildir. Sonuçları bu dosyanın “Uygulama raporu” bölümünde en fazla sekiz maddeyle kaydet. Tarih, durum, değişen dosyalar, kabul ölçütü kanıtı, yapılan ve yapılmayan testler, kalan riskler ve sonraki tek adımı belirt. Önceki raporu kaybetme. Sonraki görevi başlatma.
