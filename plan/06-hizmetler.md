# 06 · Otomatik bildirim ve üyelik kararları

**Amaç** · Otomatik mesaj ve abonelik için neyi hazır bir hizmete bırakabileceğimize karar vermek.

Yalnızca değerlendirme yap. Bu adımda kod yazma veya hizmet satın alma.

**Bittiğini nasıl anlayacağız?** Her hizmet için bir öneri, gerekçesi, maliyet belirsizliği ve karar bekleyen tek soru ver. Sonucu bu dosyanın raporuna yaz.

**Ne zaman durmalı?** Yalnız değerlendirme. Kod, bağımlılık, hesap, ödeme veya gönderim değişikliği yapma.

<details>
<summary>AGY için uygulama ayrıntıları · Neon Low</summary>

Model kimliği `gemini-4-neon-low`

### Nereden başlamalı?

[plus.ts](../src/shared/plus.ts) · [manager.ts](../src/features/settings/manager.ts) · [quick-attendance.ts](../src/features/classes/quick-attendance.ts) · [index.ts](../workers/wp-notify/index.ts)

Taslak ile gerçek gönderimi, pilot ayarı ile üyelik denetimini ayır. Eski kodun varlığını çalışan servis kanıtı sayma.

### Beklenen çıktı

Her seçenek için tek satır yaz. Örnek başlıklar “Sağlayıcının işi / Bizim işimiz / Aylık maliyet varsayımı / Güvenlik sorumluluğu / Açık karar / Resmî kaynak”. Hazır ödeme formu, iptal ve yenileme bildirimleri ile Meta gönderiminin gerektirdiği yetkileri ayrı değerlendir. Bu görevde kod örneği veya entegrasyon üretme.

### Uygulama sınırları


Meta ve üyelik için ayrı ayrı hazır sağlayıcının üstleneceği işleri, bize kalacak kontrolleri ve mevcut mimariyle çelişkileri çıkar. Güncel sağlayıcı iddialarını resmi kaynakla destekle.

**Meta.** Mevcut taslak ve teklif ekranı otomatik gönderim sayılmaz. Eski workers/wp-notify kodunu etkin varsayma. Onaylı test ortamı, yetkili kurum ve alıcı, şablon, maliyet, tek gönderim ve teslim durumu doğrulaması gerekli. Gerçek kişilere test mesajı gönderme.

**Üyelik.** Hesap veya kurum bazını kararlaştır. Pilot ayarı abonelik kontrolü değildir. Ödeme, Meta ve harici LLM için sırları tarayıcıya koyma. Özel sunucu ve Supabase mevcut mimaride yok. Değişiklik gerekiyorsa önce ayrı karar al.

Şimdilik yalnız tasarım ve yük değerlendirmesi. Hazır ödeme formu, sağlayıcının abonelik yönetimi ve doğrulanmış bildirimleriyle kendi kodunu azaltmayı değerlendir. Öğrenci verilerini ödeme sistemine taşıma. Gerçek mesaj, tahsilat veya hesap değişikliği yapma. Meta ve üyeliğin uygulamasını aynı oturumda üstlenme.

</details>

## Uygulama raporu

- **Tarih ve durum:** 2026-12-22 · Tamamlandı (yalnız tasarım değerlendirmesi; kod, bağımlılık veya hizmet değişikliği yapılmadı).
- **Değişen dosyalar:** Yalnızca `plan/06-hizmetler.md`.
- **Kod karşılaştırması kanıtı:** `src/shared/plus.ts` (`VITE_PLUS_PILOT` bayrağı) üyelik denetimi değil dağıtım bayrağıdır; `src/features/settings/manager.ts` ve `src/features/classes/quick-attendance.ts` yalnızca `wa.me` taslağı açar (otomatik gönderim değildir); `workers/wp-notify/index.ts` eski bir Cloudflare Worker taslağıdır (yalnız Google `userinfo` kontrol eder, abonelik/kurum yetkisi, tekil gönderim/idempotency ve teslim webhook'u yoktur, çalışan servis kanıtı sayılmaz).
- **Öneri ve gerekçe (Otomatik WhatsApp → Meta Cloud API + ince sunucu ucu):** Hazır aracı yerine doğrudan Meta WhatsApp Cloud API (Utility şablonları) önerilir; şablon onayı ve teslimat Meta'da kalır, mesaj başı ücretle sabit gider sıfırlanır. Ancak mevcut "sıfır sunucu" mimarisiyle çelişir: `WHATSAPP_TOKEN`, kurum/alıcı yetkisi, tekil gönderim ve teslim durumu webhook'u için ince bir sunucu ucu şarttır. **Açık karar:** Otomatik gönderim tek merkezî eYoklama WABA numarasından mı, yoksa kurumun kendi Meta/WABA hesabından mı çıkacak?
- **Öneri ve gerekçe (Üyelik → Merchant of Record: Paddle veya Lemon Squeezy):** Hazır ödeme formu, vergi/fatura (KDV), iptal/yenileme ve müşteri portalını sağlayıcıya bırakmak tek kişilik bakım yükünü en aza indirir. Yalnız imzalı webhook doğrulaması ve abonelik durumunu saklayacak ince bir sunucu/depo katmanı gerekir (öğrenci verisi ödeme sistemine taşınmaz). **Açık karar:** Plus üyeliği Google hesabı bazlı mı yoksa defter/kurum bazlı mı tanımlanacak?
- **Seçenek özeti (Sağlayıcının işi | Bizim işimiz | Aylık maliyet varsayımı | Güvenlik sorumluluğu | Açık karar | Resmî kaynak):**
  - **Meta WhatsApp Cloud API (Otomatik bildirim):** Şablon onayı, mesaj iletimi ve teslim webhook'ları | İnce sunucu ucu, kurum/alıcı yetki kontrolü, tekil gönderim ve teslim kaydı | Mesaj başı Utility ücreti (TR tarifesi üç ayda bir güncellenir; hacim belirsiz) | Token ve webhook imzası yalnız sunucuda; tarayıcıya sır konmaz | Tek merkezî WABA mı, kurumun kendi WABA'sı mı? | https://developers.facebook.com/docs/whatsapp/pricing ve https://developers.facebook.com/docs/whatsapp/cloud-api/messages/utility-templates
  - **Paddle / Lemon Squeezy (MoR Üyelik):** Hazır ödeme formu, KDV/fatura, kart yenileme, iptal ve müşteri portalı | Webhook imza doğrulaması, Plus yetki durumu okuma/yazma ve ücretsiz sürümü koruma | Sabit ücret yok; işlem başı komisyon (~%5 + sabit ücret, kur ve satış hacmi belirsiz) | Ödeme/webhook sırları sunucuda; öğrenci verisi ödeme sağlayıcısına gitmez | Hesap bazlı mı, kurum/defter bazlı mı? | https://developer.paddle.com/subscriptions/overview ve https://docs.lemonsqueezy.com/guides/developer-guide/customer-portal
  - **Stripe Checkout + Billing (Alternatif Üyelik):** Hazır ödeme formu, abonelik yaşam döngüsü ve müşteri portalı | MoR olmadığı için Türkiye vergi/e-fatura uyumu + webhook ve yetki sunucusu | İşlem komisyonu + Billing ücreti (TR yerel ödeme/fatura ek yükü belirsiz) | Webhook imzası sunucuda; vergi/fatura sorumluluğu bizde | TR şirketi/fatura desteği hazır mı? | https://stripe.com/docs/billing/subscriptions/overview ve https://stripe.com/docs/billing/subscriptions/customer-portal
- **Testler ve kalan riskler:** Kod değişmediği için dört otomatik kontrol çalıştırılmadı; yalnızca kaynak dosyalar ve resmî dokümanlar doğrulandı. Riskler: her iki hizmet de mevcut "sunucusuz" mimariye ince bir sunucu + durum katmanı eklemeyi gerektirir; Meta işletme doğrulaması ve şablon onayı zaman alabilir; 05 henüz karar bekliyor.
- **Sonraki tek adım:** Kullanıcı ile önce iki açık kararı (WABA sahipliği ve üyelik kapsamı) ve ince sunucu katmanı sınırını netleştirmek; kodlamaya geçmeden 05 kararını beklemek.

### 2. tur doğrulama (2026-12-22)

- **Tarih ve durum:** 2026-12-22 · Tamamlandı · 2. tur (yalnız tasarım değerlendirmesi; kod, bağımlılık veya gerçek hizmet değişikliği yapılmadı).
- **Değişen dosyalar:** `plan/06-hizmetler.md`, `PLAN.md`.
- **Kod karşılaştırması kanıtı:** `src/shared/plus.ts` (`plusPilot` yalnızca `VITE_PLUS_PILOT === 'true'` dağıtım bayrağıdır, üyelik doğrulamaz), `src/features/settings/manager.ts` (`managerRow`/`saveManager` yalnızca `plusPilot && book.ownedByMe` ile `_eYoklamaMeta` içine `managerPhone` yazar), `src/features/classes/quick-attendance.ts` (`shareWithManager` yalnızca `wa.me` taslağı açar) ve `workers/wp-notify/index.ts` (yalnız Google `userinfo` kontrol eden, abonelik/kurum yetkisi, idempotency ve teslim webhook'u olmayan eski taslak) 1. tur raporuyla birebir doğrulandı.
- **Kabul ölçütü kanıtı:** Otomatik bildirim (Meta Cloud API + ince sunucu ucu) ve üyelik (MoR: Paddle/Lemon Squeezy; alternatif: Stripe) için tek satırlık tablo başlıkları, maliyet belirsizlikleri, güvenlik sorumlulukları, resmi kaynaklar ve karar bekleyen tek sorular 1. tur raporunda korunup doğrulandı; `PLAN.md` durum tablosu 01, 02, 04, 05 ve 06 için güncel gerçeklikle hizalandı.
- **Yapılan ve yapılmayan testler:** Kod değişmediği için dört otomatik kontrol (`check:arch`, `check:types`, `test`, `build`) ve E2E çalıştırılmadı; ilgili dört kaynak dosya doğrudan okunarak doğrulandı.
- **Kalan riskler:** İki hizmet de mevcut sıfır-sunucu mimarisine ince sunucu ucu + durum katmanı ekler; Meta işletme/şablon onayı ve TR vergi/komisyon varsayımları belirsizliğini korur; 04 ücretsiz hedefi ve 05 asistan kararları açık.
- **Sonraki tek adım:** 06 için WABA sahipliği (merkezî vs. kurum) ve Plus üyelik kapsamı (hesap vs. kurum/defter) kararlarını kullanıcıyla netleştirmek; uygulama başlatmadan önce onay almak.

### Test ortamı

- `node --experimental-strip-types services/plus/sandbox.mjs` yerel test sunucusunu açar. Örnek Plus ve ücretsiz defterleri, beş soru kotası ve örnek yoklama için tek bildirim kaydı vardır. İlk test sürümünde durum bellekte tutuluyordu.
- HTTP denemesinde kimliksiz istek, ücretsiz ve Plus yetkileri, altıncı sorunun reddi ve aynı bildirimin tekrar kuyruğa alınmaması doğrulandı. Sağlayıcı çağrıları taklit edilir.
- OpenAI için sabit anonim soru ve katı yanıt şeması, Meta için sunucuda belirlenen test alıcısına şablon isteği, Paddle için imzalı üyelik olayı eklendi. Sağlayıcı ağ çağrıları testte taklit edildi. Yerel HTTP testinde imzasız değişiklik reddedildi, üyelik açılıp iptal edildi ve eski olay üyeliği tekrar açmadı.
- Kaynaklar [OpenAI yapılandırılmış yanıt](https://developers.openai.com/api/docs/guides/structured-outputs), [Meta WhatsApp API](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview) ve [Paddle üyelik olayları](https://developer.paddle.com/build/subscriptions/provision-access-webhooks/).
- Gerçek İBKK hesabı, gerçek Google kimliği, kalıcı üyelik ve sağlayıcıların kendi test hesapları açık. Gerekli OpenAI, Meta ve Paddle test bilgileri bu ortamda tanımlı değil.

### Üyelik ile tarayıcı arasındaki test

- `EYOKLAMA_PLUS_TEST_PORT=8098 npm run test:e2e` koşusu, imzalı örnek üyelik olayıyla tarayıcıdaki Plus ekranını açar. İptal sonrası yeni soru reddedilir. Sayfa yenilendiğinde klasik sınıf ekranı açılır. Gecikmiş etkinleştirme olayı üyeliği geri açmaz.
- Google bağlantı kodu, kimliğin ve Drive defter izninin doğrulanmasını ayrı yapar. Örnek Google yanıtlarında farklı, kaldırılmış veya çöpteki defter reddedildi. Salt okuyabilen hesapta bildirim yetkisi kapalı kaldı. [Google OAuth belgeleri](https://developers.google.com/identity/protocols/oauth2/web-server)
- Yerel sunucuda Google sağlayıcı denemesi yalnız `EYOKLAMA_PLUS_TEST_GOOGLE_BOOK` ve `EYOKLAMA_PLUS_TEST_GOOGLE_SUB` birlikte tanımlandığında açılır. OpenAI denemesi `EYOKLAMA_PLUS_TEST_MODEL` ve `EYOKLAMA_PLUS_TEST_OPENAI_KEY` ile açılır. Bu değişkenler sunucuya aittir. Yapılandırılmış test defteri ve test kullanıcısı henüz mevcut değil.
- Test tarayıcısının `/demo/plus-test` girişi yalnız geliştirme sunucusunda çalışıyor. Canlı `/demo/plus` örnek defter gösteriyor.

Mimari, tip ve derleme kontrolleri geçti. 219 birim ve 19 tarayıcı testi başarılı. Test ayarı açıkken alınan üretim derlemesinde test yolu ve test kimliği bulunmadı.

### Yeniden başlatma testi

- Üyelik durumu, İstanbul tarihine göre günlük soru kotası ve bildirim anahtarları diskte saklanır. Aynı süreçte gelen eşzamanlı yazımlar sıraya girer. Durum dosyası okunamadığında sunucu üyeliği sıfırlamak yerine açılışı durdurur.
- HTTP denemesinde sunucu kapatılıp açıldı. İptal edilmiş üyelik kapalı kaldı. Gecikmiş etkinleştirme olayı üyeliği açmadı. Dolu kota ve daha önce kabul edilmiş bildirim aynı kaldı.
- Varsayılan test durumu `~/.local/state/eyoklama/plus-test/` altında tutulur. Örnek mod ile Google test defteri ayrı dosya kullanır. `EYOKLAMA_PLUS_TEST_STATE` açık bir dosya yolu seçebilir. Bir dosyayı aynı anda tek test sunucusu kullanır. Playwright her koşuda ayrı geçici durum dosyası açar.
- Mimari ve tip kontrolü, derleme, 220 birim ve 19 tarayıcı testi geçti. Sağlayıcıların test ortamlarına bağlantı ve gerçek İBKK üyeliği açık.

### Meta test gönderimi

- Meta test modu yalnız örnek defter ve önceden yapılandırılan tek test alıcısıyla çalışır. Sunucuda `EYOKLAMA_PLUS_TEST_META_` önekiyle `TOKEN`, `VERSION`, `PHONE_ID`, `RECIPIENT`, `TEMPLATE` ve `LANGUAGE` birlikte tanımlanır. Ayarlar kapalıyken yerel bildirim denemesi dışarı bağlanmaz.
- İstek gönderilmeden önce bildirim anahtarı saklanır. Meta mesaj kimliği döndürürse sunucu kimliği kaydeder. Bu sonuç sağlayıcının isteği aldığını gösterir. Teslim bilgisi ayrı bir Meta bildirimi gerektirir.
- Örnek Meta yanıtıyla çalışan HTTP testinde olumlu yanıt ve kayıp yanıt senaryoları ayrı ayrı denendi. Sunucu yeniden açıldığında iki senaryoda da aynı bildirim için ikinci sağlayıcı çağrısı olmadı. Gerçek Meta hesabı ve teslim bildirimi henüz doğrulanmadı.

### Meta teslim durumu

- Test sunucusu `/plus/meta-test` üzerinden kurulum doğrulamasını ve imzalı teslim bildirimlerini kabul eder. Test göndericisi ayarlarına ek olarak `EYOKLAMA_PLUS_TEST_META_VERIFY_TOKEN` ve `EYOKLAMA_PLUS_TEST_META_APP_SECRET` gerekir.
- Sunucu yalnız seçili test göndericisi ve alıcısının durumlarını saklar. Yetkili test kullanıcısı `/plus/notice-status` üzerinden örnek bildirimin durumunu okuyabilir. Erken veya gecikmiş bildirimler kaydedildiğinde teslim durumu geriye gitmez.
- Yerel HTTP testinde kurulum doğrulaması, geçersiz imzanın reddi ve `submitted` durumunun `delivered` olması doğrulandı. Meta hesabından gerçek teslim olayı henüz alınmadı. [Meta bildirim belgeleri](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/)

### Tarayıcıdan bildirim denemesi

- `/demo/plus-test` içinde örnek üyelik açıkken “Bildirim denemesi” paneli durum okuma ve örnek gönderim akışını sunuyor. Playwright ayrı bir geçici dosyayla başlıyor ve sağlayıcı ayarlarını yok sayıyor. Üyeliğin açılması, örnek isteğin tekrarlanmaması ve iptal sonrası klasik ekranın kalması temiz kopyada doğrulandı.
- Google test defteri ve hesap kimliği, OpenAI model ve anahtarı, Meta test göndericisi ve alıcı ayarları bu oturumda tanımlı değildi. Sağlayıcı testleri ve gerçek İBKK üyeliği açık.

## Yeni konuşmaya başlangıç promptu

> AGENTS.md, PLAN.md ve plan/06-hizmetler.md dosyasını oku. “Nereden başlamalı?” bölümündeki akışı ve örnekleri gerçek kodla karşılaştır. Kabul ölçütünü doğrula, durma noktasına uy. Açıkça onaylanan kapsamı uygula. Onay yoksa önce kapsamı ve riskleri bildir. Sonuçları bu dosyanın “Uygulama raporu” bölümünde en fazla sekiz maddeyle kaydet. Tarih, durum, değişen dosyalar, kabul ölçütü kanıtı, yapılan ve yapılmayan testler, kalan riskler ve sonraki tek adımı belirt. Önceki raporu kaybetme. Sonraki görevi başlatma.
