# 04 · Ücretsiz akış ve Plus ekranı

**Amaç** · Ücretsiz işlemleri korumak. Plus kullanıcısının sohbetten alıştığı ekranlara ulaşabilmesini sağlamak.

Önce ücretsiz ekranlardaki teklif düğmelerini ele al. Sohbet düzenini ayrıca doğrula.

**Bittiğini nasıl anlayacağız?** Ücretsiz kullanıcı bireysel taslakları açabiliyor. Ek hizmetler yalnız Profil’de. Plus menüsünden aynı yoklama ekranı açılıyor. AI erişilemezken klasik işlemler çalışıyor. Dar ve geniş ekran sonuçlarını kaydet.

**Ne zaman durmalı?** Üst bar kuralıyla çatışma çözülmediyse sohbet yerleşimini değiştirme. Gerçek hizmet veya üyelik kurulumu yapma.

### Profil → Sıkça Sorulan Sorular

1. Verilerim nerede tutuluyor?
2. Google hesabıma ne kadar erişiyorsunuz?
3. Uygulamayı kullanmayı bırakırsam kayıtlarıma ne olur?
4. İnternet kesilirse ne olur?
5. AI öğrenci bilgilerimi görüyor mu?

Her cevabı yayındaki sürüme göre en fazla iki kısa cümleyle yaz. Dosya sahibi ve paylaşımı, uygulamanın erişebildiği dosyaları, cihazda kalan bilgileri, çevrimdışı kayıt durumunu ve varsa dış hizmetlere giden bilgileri doğrula. Planlanan davranışı bugünün garantisi gibi anlatma. 03 ve 05 değişirse cevapları yeniden sına.

<details>
<summary>AGY için uygulama ayrıntıları · Neon Medium</summary>

Model kimliği `gemini-4-neon-medium`

### Nereden başlamalı?

[settings-subviews.ts](../src/features/settings/settings-subviews.ts) · [settings-view.ts](../src/features/settings/settings-view.ts) · [top-bar.ts](../src/app/top-bar.ts) · [landing.spec.ts](../tests/e2e/landing.spec.ts)

renderMainSettingsHtml → handleSettingsAction → navigateSettingsBack. SSS için mevcut Profil satırlarını ve tek geri davranışını koru.

### Profil satırı örneği

```html
<button type="button" class="ios-list-row" data-action="settings-open-faq">
  <span class="ios-list-row-copy">
    <span class="ios-list-row-title">Sıkça Sorulan Sorular</span>
  </span>
  <span class="ios-chevron" aria-hidden="true">›</span>
</button>
```

Bu yeni işlem adı öneridir. Mevcut HTML üreticisini kullan. Ayarlar alt görünümü, başlık ve geri akışını birlikte bağla. SSS ayrı bir ücretli özellik değildir. Profil dışında yeni giriş ekleme. Her iki pakette de dar ve geniş ekranda beş soruya erişimi ve geri dönüşü doğrula.

Veli teklif satırları için [tekil bildirim](../src/features/history/parent-notify-view.ts) ve [devamsızlık ekranı](../src/features/history/history-absences-view.ts) içindeki girişleri karşılaştır. Başka amaçla kullanılan destek formunu kaldırma.

### Uygulama sınırları


Önce parent-notify-view.ts ve history-absences-view.ts içindeki teklif girişlerini izle. settings-view.ts ve üst menü davranışını karşılaştır. Klasik akışı doğruladıktan sonra yalnız onaylı Plus düzenine geç.

1. **Ücretsiz akış.** Toplu veli bildirimi için kilitli teklif girişlerini kaldır. Bireysel taslakları koru. Plus tanıtımı yalnız Profil’de belirgin “Ek hizmetler” satırında. Pilot idareci taslağını ücretsiz erişime açmadan önce alıcı ve defter doğrulamasını sına.
2. **Plus sohbeti.** Ana ekran doğrudan sohbet. Üstte geçiş düğmesi yok. Sol menüde Yeni sohbet, Defterler, Yoklamalar, İşlemler, Devamsızlık, İzinli Ekle ve Profil. Aktif defter görünür. Altta soru alanı ve hazır öneriler. İlk sürümde kalıcı geçmiş yok. Üst bar kuralıyla uyumu koddan önce konuş.

Klasik kullanım Plus olmadan tam çalışmalı. Plus kapalı ve açık durumları dar telefon ve masaüstünde karşılaştır. Ana menü kuralını önce netleştir. Üyelik kontrolü yerine pilot bayrağına güvenme. Çalışmayan özelliği işlevsel gösterme.

</details>

## Uygulama raporu

- **Tarih ve durum:** 2026-12-22 · Kısmi tamamlandı · 2. tur doğrulandı / durma koşulu korundu (önceki durum: 1. turda sohbet yerleşimi geri alındı, `landing.spec.ts:27` `writes=0` düzeltildi; ücretsiz akış, Profil `Ek hizmetler` ve `Sıkça Sorulan Sorular` eklendi). Üst bar kararı olmadığı için yeni sohbet yerleşimi eklenmedi; klasik ana ekran ve 3 ikonlu üst bar korundu.
- **Değişen dosyalar:** 2. tur: `tests/unit/free-and-plus.test.ts`, `plan/04-plus.md`, `PLAN.md` (1. turda: `src/features/history/parent-notify-view.ts`, `src/features/history/history-absences-view.ts`, `src/features/settings/faq-and-plus.ts`, `src/features/settings/settings-view.ts`, `tests/e2e/free-and-plus.spec.ts`, `tests/e2e/landing.spec.ts`).
- **Kabul ölçütü kanıtı:** Kilitli toplu veli teklif düğmeleri yok, bireysel WhatsApp taslakları çalışıyor; Plus tanıtımı yalnız Profil → `Ek hizmetler` satırında; Profil → `Sıkça Sorulan Sorular` (5 soru, ≤2 cümle; 03 çevrimdışı koruma ve `localStorage` kapsamıyla uyumlu) tek geri ile çalışıyor; normal ve `VITE_PLUS_PILOT=true` kipinde klasik ana ekran (`#homeLists`, `#homeSearch`), 3 ikonlu üst bar ve yerel soru prototipi (`demoAnswer`) korundu.
- **Ücretsiz ve pilot doğrulaması:** 2. turda `tests/unit/free-and-plus.test.ts` genişletilerek `VITE_PLUS_PILOT=false` kipinde `managerRow` ve `shareWithManager` çağrılarının geçerli telefonla dahi engellendiği; `VITE_PLUS_PILOT=true` kipinde yalnız defter sahibine `managerRow` gösterildiği, yanlış defter / eksik kayıt / geçersiz telefonda `shareWithManager`’ın engellendiği ve eşleşen kayıtta öğrenci adı içermeyen `wa.me` özetinin açıldığı doğrulandı.
- **Dar ve geniş ekran sonuçları:** Örnek defterle `390x844` (dar telefon) ve `1280x800` (geniş masaüstü) görünümlerinde normal ve `VITE_PLUS_PILOT=true` kiplerinde klasik giriş, 3 ikonlu üst bar, SSS ve Ek hizmetler yatay taşma ≤2px ile doğrulandı; `landing.spec.ts` pilot testinde `Hocalar ve Erişim` altında idareci numarası kaydı doğrulandı.
- **Yapılan testler:** `npm run check:arch` (148 dosya), `npm run check:types`, `npm run test` (39/39 dosya, 209/209 test), `npm run build`, tam `npm run test:e2e` (16/16) ve tam `VITE_PLUS_PILOT=true npm run test:e2e` (16/16).
- **Yapılmayan testler ve kalan riskler:** Gerçek Google hesabı, canlı defter, gerçek WhatsApp gönderimi ve canlı AI/üyelik bağlantısı denenmedi; Plus sohbet yerleşimi ve üst bar uyumu kullanıcı kararı beklendiği için uygulanmadı; `plusPilot` yalnız pilot dağıtım bayrağıdır (üyelik doğrulaması yapmaz); 03 veya 05 değişikliklerinde SSS yanıtları yeniden doğrulanmalıdır.
- **Sonraki tek adım:** Kullanıcıyla üst bar ve Plus sohbet yerleşimi kararını netleştirmek; onaylanırsa sohbet yerleşimini eklemek, aksi halde [05 · Türkçe asistan](05-asistan.md) adımına geçmek.

### Yerel uygulama

- `/demo/plus` örnek İBKK defterini sohbetle açıyor. Menü sınıflar, işlemler, devamsızlık, izin ve profil için var olan ekranları kullanıyor. Üst bardaki üç kısayol korunuyor. Sohbet bellekte kalıyor.
- İdareciye WhatsApp taslağı ücretsiz. Alıcı numarası, aktif defter ve kayıt kontrol ediliyor. Numarayı yalnız defter sahibi değiştirebiliyor.
- Canlı örnek Plus ve klasik demo tarayıcıda doğrulandı. Cloudflare Pages sürümü `6a4888b8`. Gerçek defter üyeliği açık.

## Yeni konuşmaya başlangıç promptu

> AGENTS.md, PLAN.md ve plan/04-plus.md dosyasını oku. “Nereden başlamalı?” bölümündeki akışı ve örnekleri gerçek kodla karşılaştır. Kabul ölçütünü doğrula, durma noktasına uy. Açıkça onaylanan kapsamı uygula. Onay yoksa önce kapsamı ve riskleri bildir. Sonuçları bu dosyanın “Uygulama raporu” bölümünde en fazla sekiz maddeyle kaydet. Tarih, durum, değişen dosyalar, kabul ölçütü kanıtı, yapılan ve yapılmayan testler, kalan riskler ve sonraki tek adımı belirt. Önceki raporu kaybetme. Sonraki görevi başlatma.
