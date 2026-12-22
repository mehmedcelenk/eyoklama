# 02 · Kodu sadeleştirme

**Amaç** · Bir ayarın nasıl değiştiğini, dosyalar arasında kaybolmadan takip edebilmek.

Önce tek bir ekranı sadeleştir. Sırf dosya kısalsın diye yeni dosyalar açma.

**Bittiğini nasıl anlayacağız?** Aynı seçimler ve geri dönüş korunuyor. Değişen akışı önce ve sonra kaç dosyada izlediğini ve sadeleşen bir iç bloğu raporla.

**Ne zaman durmalı?** Bir özellik değişikliği, veri biçimi değişikliği veya geniş kapsamlı taşıma gerekiyorsa onu ayrı öneri olarak bırak.

<details>
<summary>AGY için uygulama ayrıntıları · Neon Low</summary>

Model kimliği `gemini-4-neon-low`

### Nereden başlamalı?

[settings-view.ts](../src/features/settings/settings-view.ts) · [preferences.ts](../src/features/settings/preferences.ts) · [home-search.spec.ts](../tests/e2e/home-search.spec.ts)

handleSettingsAction → renderSettingsView → renderPreferencesSubViewHtml. İlk denemede yalnız tercih ekranını izle. Diğer klasörler sonraki adaylar.

### İlk örnek · Kapalı ayarı koru

```ts
const saved = Boolean(targetNotebook.meta?.requireCourseNote);
const required = requireCourseDraft ?? saved;
page.innerHTML = renderPreferencesSubViewHtml(targetNotebook, activeSort, required);
```

Mevcut sahiplik kontrolünün içinde kal. `??` yalnız değer eksikse kayıtlı ayara döner. Kayıtlı değer açıkken kullanıcı kapattıysa yeniden çizimde kapalı kalmalı. Geri dönüşü ve kaydetmeden çıkışı da sına. Mevcut kod zaten bunu yapıyorsa sırf isim değiştirmek için düzenleme yapma.

### Uygulama sınırları


İlk aday settings-view.ts içindeki tercih ekranı. Giriş ve geri dönüşü izle, mevcut testle davranışı kaydet. AGENTS.md içindeki startLesson örneğini yardımcıların içinde de uygula. Diğer klasör önerileri sonraki adaylardır. Tek seferde hepsini taşıma.

Davranışı değiştirmeden önce dosya boyutlarını ve import ilişkilerini yeniden ölç. Büyük toplu yeniden adlandırma yapma. En fazla fayda sağlayan tek kümeyle başla.

- Okunabilirlik denemesi için bir ana akışı seç. Kısa ve açık adlarla, yukarıdan aşağıya okunacak biçimde düzenle. AGENTS.md içindeki esnek uzunluk hedeflerini uygula. 150 satırı inceleme işareti olarak kullan. Ana akışın anlaşılmasını kolaylaştırıyorsa yardımcıları aynı dosyada tut. Yalnızca sayıya ulaşmak için dosya bölme. Önce ve sonra aynı işlemi anlamak için kaç dosya açıldığını karşılaştır. 280 satırda ayrıştırma ve 350 satır üst sınırı geçerli.

- classes içinde setup, roster ve attendance ayrımını değerlendir. Önce take-attendance.ts, wizard-step-actions.ts ve wizard-model.ts içindeki birlikte değişen işleri belirle.
- history altında raporlar, izinler ve veli bildirimlerini anlamlı alt klasörlerde grupla. Örnekler reports, leave, parents. Kardeş özellikler arası import oluşturma.
- settings-view.ts ve sharing-view.ts içinde büyüyen ekran oluşturma ve işlem mantığını gerektiği kadar ayır. Mevcut HTML üreticilerini koru.
- Tek özelliğe ait kod o özellikte kalsın. Ortak kullanım kanıtı veya katman gereği olmadan shared içine taşıma.
- Her küçük taşıma sonrası import, test ve görünüm kontrolleri yap. Dosya sayısını azaltmak tek başına başarı ölçütü değil.

</details>

## Uygulama raporu

### 2. tur (2026-12-22)

- **Tarih ve durum:** 2026-12-22 · Tamamlandı (2. tur: tercihler doğrulandı, `sharing-view.ts` küçük güvenli ayrıştırma ile 280 altına indirildi; `classes/` ve `history/` geniş klasör taşımaları durma koşulu gereği ayrı öneri olarak bırakıldı).
- **Değişen dosyalar:** `src/features/settings/sharing-view.ts` (293 → 160 satır), `src/features/settings/sharing-html.ts` (yeni, 141 satır; saf HTML üretimi ayrıldı), `plan/02-kod-duzeni.md`, `PLAN.md`.
- **Kabul ölçütü kanıtı:** Tercih akışı (`settings-view.ts` 279 satır → `preferences.ts` 128 satır) 2 dosyada izleniyor; `sharing-view.ts` 280 ön kontrol uyarısından çıktı, `settings-view.ts` değişmeden mevcut HTML üreticileri korundu.
- **Tercihler dışındaki maddelerin değerlendirmesi:** `classes/` içinde 280+ satırlı dosyalar (`wizard-step-actions.ts` 336, `take-attendance.ts` 324, `wizard-model.ts` 312, `wizard-actions.ts` 289) ve `history/` altındaki düz dosya yapısı (`reports`/`leave`/`parents` adayları) geniş kapsamlı taşıma gerektirdiğinden durma koşulu gereği ayrı öneri olarak bırakıldı; ortak kullanım kanıtı olmadan `shared/` içine taşıma yapılmadı.
- **Yapılan testler:** `npm run check:arch` (148 dosya, 0 satır içi olay, 0 döngü), `npm run check:types`, `npm run test` (39 dosya, 202/202), `npm run build` ve `npx playwright test` (13/13 E2E; `home-search.spec.ts` ve `Hocalar ve Erişim` akışı dahil) geçti.
- **Yapılmayan testler:** Yok (dört kontrol ve tüm E2E testleri çalıştırıldı).
- **Kalan riskler:** `classes/` (4 dosya), `src/app/top-bar.ts` (292), `src/data/google/drive.ts` (327) ve `sheets-diff.ts` (297) hâlâ 280 ön kontrol eşiğinin üzerinde; 350 üst sınırını aşan dosya yok.
- **Sonraki tek adım:** `02` kapatıldı; kullanıcı onayıyla `03 · Oturum ve kayıt` görevine geçmek veya ileride ayrı görev olarak `classes/` ve `history/` alt klasör düzenini planlamak.

### 1. tur (2026-12-22)

- **Tarih ve durum:** 2026-12-22 · Tamamlandı (yalnız tercih ekranı kapsamı uygulandı; geniş kapsamlı klasör taşımaları durma koşulu gereği dışarıda bırakıldı).
- **Değişen dosyalar:** `src/features/settings/preferences.ts` (71 → 128 satır), `src/features/settings/settings-view.ts` (311 → 281 satır), `src/features/settings/settings-subviews.ts` (gereksiz re-export kaldırıldı), `tests/unit/settings-preferences.test.ts` (yeni birim test).
- **Kabul ölçütü kanıtı (dosya sayısı):** Tercih değişim akışı önce **3 dosyada** (`settings-view.ts` → `settings-subviews.ts` → `preferences.ts`) izlenirken, artık **2 dosyada** (`settings-view.ts` → `preferences.ts`) doğrudan takip ediliyor; yeni kaynak dosya açılmadı.
- **Sadeleşen iç blok:** `settings-view.ts` içinde dağınık duran `sortDraft`/`requireCourseDraft` durumu ile 3 ayrı tercih işlem bloğu (`settings-toggle-require-course`, `settings-set-sort-draft`, `settings-save-meta-prefs`) ve çizim hesabı (`??` ile kapalı ayarı koruma) `preferences.ts` içindeki `renderPreferencesView` ve `handlePreferencesAction` işlevlerinde toplandı.
- **Yapılan testler:** `npm run check:arch`, `npm run check:types`, `npm run test` (37 dosya, 190/190 test; `settings-preferences.test.ts` dahil) ve `npm run build` geçti.
- **Yapılmayan testler:** Playwright E2E (`tests/e2e/home-search.spec.ts`) bu oturumda tarayıcıda çalıştırılmadı.
- **Kalan riskler:** `settings-view.ts` 281 satırla 280 ön kontrol eşiğinde; diğer klasörlerdeki (`classes/`, `history/`, `sharing-view.ts`) büyüyen dosyalar henüz ele alınmadı.
- **Sonraki tek adım:** Tarayıcıda `tests/e2e/home-search.spec.ts` ile tercih ekranı ve geri dönüş akışını doğrulayıp ardından `03 · Oturum ve kayıt` görevine geçmek.

## Yeni konuşmaya başlangıç promptu

> AGENTS.md, PLAN.md ve plan/02-kod-duzeni.md dosyasını oku. “Nereden başlamalı?” bölümündeki akışı ve örnekleri gerçek kodla karşılaştır. Kabul ölçütünü doğrula, durma noktasına uy. Açıkça onaylanan kapsamı uygula. Onay yoksa önce kapsamı ve riskleri bildir. Sonuçları bu dosyanın “Uygulama raporu” bölümünde en fazla sekiz maddeyle kaydet. Tarih, durum, değişen dosyalar, kabul ölçütü kanıtı, yapılan ve yapılmayan testler, kalan riskler ve sonraki tek adımı belirt. Önceki raporu kaybetme. Sonraki görevi başlatma.
