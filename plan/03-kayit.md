# 03 · Oturum, kayıt ve pilot güvenliği

**Amaç** · Hesap değişince önceki hesabın özel bilgilerini gizlemek. Bağlantı kopunca yoklamayı kaybetmeden veya iki kez yazmadan devam edebilmek.

Önce eski bekleyen kayıtların nasıl kurtarılacağını göster. Sonra yeni çevrimdışı kayıtları kapat.

**Bittiğini nasıl anlayacağız?** A → B geçişinde özel kayıt görünmüyor. Bağlantı yokken seçimler korunuyor. Sunucu yazıp yanıt kaybolduğunda tekrar deneme ikinci sütun üretmiyor. Gerçek hesapla sınanmayan noktaları ayır.

**Ne zaman durmalı?** Kayıt sahibi veya yazma sonucu belirsizse silme ve yeniden yazma. Canlı hesap ve altyapı değişikliklerini kapsam dışında tut.

### Listeyi kaydetmeden önce

```text
Listeniz kontrol edildi.

128 öğrenci bulundu
  4 yeni öğrenci
  2 sınıf değişikliği
  1 eksik öğrenci numarası

Henüz hiçbir kayıt değiştirilmedi.

[ Sorunu Düzelt ]
```

Sayılar örnek. Yeni öğrenci ve sınıf değişikliği yalnız güvenle hesaplanabildiğinde gösterilir. Hata giderilene kadar kayıt kapalı kalır.

<details>
<summary>AGY için uygulama ayrıntıları · Neon Medium</summary>

Model kimliği `gemini-4-neon-medium`

### Nereden başlamalı?

[logout.ts](../src/features/auth/logout.ts) · [store.ts](../src/app/store.ts) · [notebook-connect.ts](../src/features/classes/notebook-connect.ts) · [drive.ts](../src/data/google/drive.ts) · [google-drive.test.ts](../tests/unit/google-drive.test.ts)

İlk izlenecek yol çıkış → hesap değişimi → discoverAndLoadInitialNotebooks. Kayıt ve liste önizlemesi farklı alt işlerdir. Onaylanan alt işe göre aşağıdaki dosyalara geç.

### Hesap geçişi örneği

```ts
const token = context.getState().session.accessToken;
if (!token) return;
const books = await discoverNotebooks(token);
if (context.getState().session.accessToken !== token) return;
context.setState({ classes: { notebooks: books } });
```

Bu parça yalnız geç gelen yanıtı gösterir. Hata ve yükleme durumunda da yeni hesabın verisini değiştirme. Çıkışta eski listeyi temizle. Tokenı saklama veya günlüğe yazma. A’nın yanıtı B’den sonra dönerse B’nin listesi aynı kalsın.

Kayıt için [yoklama akışı](../src/features/classes/take-attendance.ts), [cihaz deposu](../src/data/storage/local-storage.ts) ve [Sheets yazımı](../src/data/google/sheets-append.ts) üzerinden ilerle. Bağlantı kopması ve yanıt kaybını ayrı test et.

### Liste önizlemesi · Ayrı alt iş

[Liste okuma](../src/features/classes/roster-update.ts) → [karşılaştırma](../src/data/google/sheets-diff.ts) → [önizleme](../src/features/classes/roster-update-view.ts). [Mevcut test](../tests/unit/take-and-diff.test.ts).

```ts
const added = analysis.items.filter(item => item.type === 'added').length;
const moved = analysis.items.filter(item => item.type === 'transferred').length;
```

Mevcut denetim eksik numarada boş değişiklik listesi döndürebiliyor. Bunu sıfır değişiklik diye gösterme. Toplamı dolu öğrenci satırlarından, hata sayısını doğrulamadan, değişiklikleri güvenilir karşılaştırmadan al. Gerekirse önce yalnız toplam ve hatayı göster. Eksik satırda öğrenci numarası uydurma.

“Sorunu Düzelt” ilgili satıra veya düzeltme yönergesine götürsün. Ardından kaynağı yeniden oku. Hata çözülmeden yazma. Hata kalmadığında mevcut tek tek seçim ve onay akışını koru. Deneme verisiyle önizleme sırasında sıfır yazma, düzeltmeden sonra yalnız onaylı değişiklikler beklenir.

### Uygulama sınırları


Önce eski kuyruk ve oturum kurallarını uzlaştır. auth.ts, logout.ts, store.ts, notebook-connect.ts ve take-attendance.ts akışını izle. Sahte hesaplarla hata durumlarını önce testte üret. Eski veriyi kurtarma yolunu doğrulamadan temizliğe geçme.

- [ ] **Oturum.** Google erişim anahtarını yalnız aktif oturumun belleğinde tut. Eski kalıcı anahtarı temizle. Yenileme, süre dolması ve yeniden girişte kayıt kaybını sına.
- [ ] **Defter listesinin kaynağı Drive olsun.** Girişte yalnız aktif hesabın erişebildiği defterleri getir. Önceki hesapların yerel listesiyle birleştirme. Kalıcı kopyayı kaldırmadan önce eski ve paylaşılan defterleri, elle bağlananları ve sayfalı sonuçları doğrula. Drive yanıt vermediğinde boş liste gösterip yeni defter açtırma, yeniden deneme sun.
- [ ] **Ortak cihaz kontrolü.** İki ayrı test hesabıyla çıkış ve hesap değişimini dene. Ortak erişim verilen defterler hariç, önceki hesaba özel defter adları, sınıflar, raporlar ve bekleyen kayıtlar görünmemeli.
- [ ] **Yalnız çevrimiçi yoklama kaydı.** Bağlantı yoksa “İnternet bağlantınız yok. Yoklamanız henüz kaydedilmedi.” ve “Tekrar dene” göster. Sayfa açıkken işaretlemeleri koru. Yeni çevrimdışı kayıt biriktirme.
- [ ] **Kesinti ve mükerrer kayıt.** Google kaydı almış ama yanıt kaybolmuş olabilir. Bu durumda “Kayıt doğrulanamadı” göster. Yeniden yazmadan önce sonucu kontrol et. Yanıt kaybı, çift dokunuş ve yeniden denemede aynı yoklama yalnız bir kez oluşmalı.
- [ ] **Geçiş sonrası temizlik.** Eski bekleyen yoklamaları doğru hesapla kurtar, aktarıldıklarını doğrula. Ardından gereksiz kuyruk, otomatik gönderim, rozet, depolama ve arayüz kodunu kaldır. Testleri yeni akışa uyarla, veri kaybı kontrollerini koru.
- [ ] **Yayın güvenliği.** Cloudflare, GitHub, alan adı ve Google Cloud için yetkiler, çok faktörlü doğrulama ve hesap kurtarma. Harici bağımlılıkları az tut. Bağlantı izinlerini gereken adreslerle sınırla, Google giriş ve dosya seçimini test et.

### Pilot kontrolleri

- Eski oturumdan geç dönen yanıtları yok say. Sahibi belirsiz bekleyen kaydı silme veya gönderme. Geçişi hesap ayrımıyla birlikte doğrula. Açık sekme kapanırsa kaydedilmemiş girişin kaybolacağını belirt.
- Örnek defterde sınıf PDF’i, salt okuma, yetki iptali, aynı isimli öğrenciler ve değişen veli numaralarını test et. WhatsApp taslağında öğrenci, dönem ve alıcıyı doğrula. Gerçek mesaj gönderme.
- Kurum dosyayı yönetsin. Erişimleri ayrılması gereken grupları ayrı dosyalarda tut. Korumalı hücreler gizlilik veya değiştirilemez geçmiş garantisi vermez.
- Temiz kurulumdan yalnız uygulama çıktısını yayımla. Öğrenci dosyalarını ve raporları yayın ile uygulama önbelleğinin dışında tut. Yedekten dönmeyi ve eski sürüme dönüşü dene. Olay sorumlusu, erişim iptali, saklama, silme ve KVKK değerlendirmesini kurumla netleştir.
- Kod değişikliklerinde mimari, tip, test ve derleme kontrollerini çalıştır. Tarayıcı testlerini ve gerçek izin denemelerini ayrı değerlendir.

### Pilot kaynakları

- [Google Drive izin kapsamları](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Google Sheets koruma sınırları](https://support.google.com/docs/answer/1218656?hl=tr)
- [OWASP oturum yönetimi](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

Uygulamadan önce AGENTS.md ve .agents/rules içindeki eski kuyruk gereksinimiyle yeni kararı uzlaştır.

</details>

## Uygulama raporu

- **Önceki durum:** Henüz uygulanmadı.
- **Tarih ve durum (2026-12-22):** Kod kapsamı tamamlandı (`03 · Oturum, kayıt ve pilot güvenliği`); canlı Google hesabı ve altyapı/yayın güvenliği kontrolleri kapsam dışı kuralı gereği açık bırakıldı.
- **Değişen dosyalar:** `AGENTS.md`, `.agents/rules/state.md`, `src/data/google/auth.ts`, `src/data/google/drive.ts`, `src/data/google/sheets-append.ts`, `src/data/google/sheets-diff.ts`, `src/data/google/sheets-diff-sync.ts`, `src/data/storage/local-storage.ts`, `src/app/store.ts`, `src/app/shell.ts`, `src/features/auth/auth-view.ts`, `src/features/auth/logout.ts`, `src/features/classes/notebook-connect.ts`, `src/features/classes/classes-view.ts`, `src/features/classes/wizard-actions.ts`, `src/features/classes/take-attendance.ts`, `src/features/classes/legacy-queue-recovery.ts`, `src/features/classes/take-attendance-view.ts`, `src/features/classes/attendance-actions.ts`, `src/features/classes/save-choice.ts`, `src/features/classes/roster-update.ts`, `src/features/classes/roster-update-view.ts`, `src/features/classes/roster-actions.ts`, `tests/unit/google-drive.test.ts`, `tests/unit/take-and-diff.test.ts`, `tests/unit/session-and-save-safety.test.ts`.
- **Kabul ölçütü kanıtı:** Access token yalnız bellekte (`eyoklama_cached_google_session` temizlenir); çıkış/hesap değişiminde defterler/gruplar/geçmiş/yerel tercihler sıfırlanır; Drive `nextPageToken` sayfalamalı tek kaynaktır ve geç dönen A yanıtı B’yi ezmez, Drive hatasında yeni defter yerine `Tekrar Dene` açılır; çevrimdışı kayıtta kuyruk biriktirilmeden seçimler bellekte korunur; yanıt kaybında `Tekrar dene` önce `findWrittenAttendanceColumn` ile sunucuyu doğrulayıp ikinci sütun üretmez; eski kuyruk yalnız eşleşen e-posta için aktarılır, sahibi belirsiz veya başka hesaba ait kayıtlar silinmez/gönderilmez; liste önizlemesi eksik numarada sıfır fark uydurmaz ve `Sorunu Düzelt` bitmeden yazımı kapatır.
- **Yapılan testler:** `npm run check:arch` (146 dosya <= 350 satır, 0 döngü, 0 inline handler), `npm run check:types` (0 hata), `npm run test` (38/38 dosya, 198/198 test geçti), `npm run build` (başarılı).
- **Yapılmayan testler:** İki gerçek Google test hesabıyla canlı A → B geçişi, gerçek Safari/Chrome popup/401 yenileme, gerçek Drive yetki iptali / salt okuma, örnek defterde canlı sınıf PDF ve WhatsApp taslağı saha denemesi ile Playwright tarayıcı testleri çalıştırılmadı.
- **Kalan riskler ve eksikler:** Canlı altyapı maddeleri (Cloudflare/GitHub/Google Cloud MFA ve yetkiler, CSP/`_headers`, yedekten/eski sürüme dönüş ve KVKK sorumlulukları) durma kuralı gereği uygulanmadı; salt okuma (`reader`) kullanıcısının `appProperties` etiketi olmayan eski bir dosyayı elle bağlaması durumunda sonraki girişte yeniden bağlaması gerekebilir.
- **Sonraki tek adım:** İki test Google hesabıyla canlı tarayıcıda A → B geçişi, internet kesintisi ve yanıt kaybı saha testini yapıp `03` pilot kontrollerini kapat, ardından `04` adımını ayrı konuşmada başlat.

### 2. tur doğrulama ve iyileştirme raporu

- **Tarih ve durum (2026-12-22 · 2. tur):** Kod ve yerel tarayıcı testi kapsamı tamamlandı; canlı Google hesabı ve altyapı/yayın güvenliği kontrolleri durma koşulu gereği açık bırakıldı.
- **Değişen dosyalar:** `src/data/google/sheets-append.ts`, `src/features/classes/take-attendance.ts`, `src/features/classes/take-toolbar.ts`, `src/features/classes/legacy-queue-recovery.ts`, `src/features/classes/classes-view.ts`, `src/features/classes/notebook-connect.ts`, `src/features/auth/auth-view.ts`, `src/features/settings/sharing-view.ts`, `src/features/history/history-absences-view.ts`, `src/features/history/preview.ts`, `src/data/storage/keys.ts`, `src/data/storage/local-storage.ts`, `src/app/shell.ts`, `tests/unit/session-and-save-safety.test.ts`, `tests/e2e/session-and-save-safety.spec.ts`, `plan/03-kayit.md`, `PLAN.md`.
- **Kayıt belirsizliği kanıtı:** Çevrimdışıyken `Kaydet` düğmesi artık sessizce kilitlenmeyip `İnternet bağlantınız yok` + `Tekrar dene` uyarısını açar; yanıt kaybından sonra çevrimdışı deneme yapılsa bile doğrulama kilidi (`pendingVerifyColumnIndex`, başlık ve işaret anlık görüntüsü) korunur; `findWrittenAttendanceColumn` sütun sınırı `400` hatasında satır bazlı aralıkla güvenli doğrulamaya düşer; kayıt sürerken oturum değişirse geç yanıt yeni oturuma yazılmaz.
- **Hesap ayrımı kanıtı:** Çıkış ve hesap geçişinde `eyoklama_seen_patterns_v1`, `sharing-view` hoca izin listesi, rapor önizleme dosyası/penceresi, açık hızlı menü ve gizli sekme DOM’u temizlenir; `previousEmail` boşken yapılan yeni girişte de eski yerel tercihler sıfırlanır; geç dönen hoca izin listesi veya eski defter yükleme yanıtı yeni oturumu/defteri ezmez; eski kuyruk kurtarma bandı ana ekranda da yalnız doğrulanmış eşleşen hesap için görünür.
- **Yapılan testler:** `npm run check:arch` (148 dosya <= 350 satır, 0 döngü, 0 inline handler), `npm run check:types` (0 hata), `npm run test` (39/39 dosya, 208/208 birim testi geçti), `npm run build` (başarılı), `npm run test:e2e` (16/16 Playwright E2E testi geçti; 3 yeni `03` senaryosu dahil).
- **Yapılmayan testler:** İki gerçek Google test hesabıyla canlı A → B geçişi, gerçek tarayıcıda Google OAuth popup/401 yenileme, gerçek Drive yetki iptali / salt okuma ve canlı WhatsApp taslağı saha denemeleri yapılmadı.
- **Kalan riskler ve eksikler:** Canlı altyapı maddeleri (Cloudflare/GitHub/Google Cloud MFA ve yetkiler, CSP/`_headers`, yedekten/eski sürüme dönüş, KVKK sorumlulukları) kapsam dışı kuralı gereği açıktır; `appProperties` etiketi olmayan salt okuma (`reader`) paylaşılan dosyası sonraki girişte yeniden bağlama gerektirebilir.
- **Sonraki tek adım:** İki test Google hesabıyla canlı tarayıcıda A → B geçişi, çevrimdışı kayıt ve yanıt kaybı saha testini tamamlayıp altyapı/pilot kontrollerini kapat; ardından `04` adımına geç.

### Güncel doğrulama

- Temiz kopyada iki tarayıcı koşusunda hesap değişimi, çevrimdışı kayıt, kayıp yanıt sonrası mükerrer yazma ve eski bekleyen kayıtların hesapla eşleştirilmesi geçti. Bu testler kontrollü Google yanıtları kullanıyor.
- Teknik referans güncel davranışı gösteriyor. Bağlantı kesilince işaretler açık sayfada durur. Kullanıcı bağlantı gelince yeniden dener. Kayıt belirsizse uygulama defteri kontrol eder.
- Gerçek iki test hesabı ve boş örnek Google defteriyle saha turu ile altyapı hesaplarının yetki denetimi açık.

## Yeni konuşmaya başlangıç promptu

> AGENTS.md, PLAN.md ve plan/03-kayit.md dosyasını oku. “Nereden başlamalı?” bölümündeki akışı ve örnekleri gerçek kodla karşılaştır. Kabul ölçütünü doğrula, durma noktasına uy. Açıkça onaylanan kapsamı uygula. Onay yoksa önce kapsamı ve riskleri bildir. Sonuçları bu dosyanın “Uygulama raporu” bölümünde en fazla sekiz maddeyle kaydet. Tarih, durum, değişen dosyalar, kabul ölçütü kanıtı, yapılan ve yapılmayan testler, kalan riskler ve sonraki tek adımı belirt. Önceki raporu kaybetme. Sonraki görevi başlatma.
