# eYoklama · Plan dizini

**Önce konuş, sonra kodla.** Kapsamı, etkileri ve varsa silinecekleri açıkla. Kullanıcının açık onayını bekle. Plana eklemek uygulama izni vermez. Testlerde örnek veri ve test hesapları kullan.

## Ürün kararları

Tek ürün, tek kod tabanı. Ortak işlemleri hem klasik ekranlardan hem asistandan kullan. Ücretsiz sürümün Plus hizmetlerine bağımlılığı olmasın.

- **eYoklama ücretsiz.** Defterler, liste aktarımı, paylaşım, yoklama, izin, arama, devamsızlık analizi, haftalık özet, PDF, Word, CSV ve boş listeler. Veliye tek tek ve idareciye WhatsApp taslağı açmak ücretsiz. Göndermeyi kullanıcı tamamlar.
- **Plus · İsteğe bağlı ücretli hizmet.** Türkçe AI asistanı, Meta üzerinden veli ve idareciye otomatik WhatsApp bildirimi. İleride fotoğraftan eski yoklamaları aktarma. Fiyat ve satış tarihi açık.
- **Sunum.** Yalnız örnek verilerle baştan sona denenmiş işleri canlı göster. Yerel dört soru prototipi LLM değil. Yayın ve yerel sürümü ayır. İnternet kesintisi için yedek görüntü hazırla.
- **Şimdilik dışarıda.** Ders programı, eksik ders tahmini, widget, özel ses tanıma, ayrı Standart uygulama ve ödeme entegrasyonu. Ses için önce klavye mikrofonunu dene.

## Nereden başlayacağım?

**Güncel durum (2026-12-22)** · Arayüz değişikliklerinden sonra temiz adayda `npm ci`, mimari, tip, 224 birim testi ve derleme geçti. Ana çalışma kopyasında 20 tarayıcı testi geçti. Git'in mevcut indeksi çalışma kopyasının gerisinde ve tek başına tip kontrolünü geçmiyor. Yapılanlar ve kalan işler görev dosyalarının sonundaki raporlarda yer alır.

| Adım | Sonunda neyi görmek istiyoruz? | Neon | Durum |
|---|---|---|---|
| [01 · Proje temizliği](plan/01-temizlik.md) | Yeni bir bilgisayarda projeyi kurup çalıştırabilmek. Gereksiz dosyaları Git takibinden çıkarırken yerel kopyaları korumak. | Medium | Temiz çalışma adayı doğrulandı. Mevcut Git indeksi tip kontrolünü geçmiyor. |
| [02 · Kodun okunması](plan/02-kod-duzeni.md) | Bir ayarın nasıl değiştiğini, dosyalar arasında kaybolmadan takip edebilmek. | Low | Tamamlandı · 2. tur (dar kapsam; geniş taşıma ayrı öneri) |
| [03 · Oturum ve kayıt](plan/03-kayit.md) | Hesap değişince önceki hesabın özel bilgilerini gizlemek. Bağlantı kopunca yoklamayı kaybetmeden veya iki kez yazmadan devam edebilmek. | Medium | Tamamlandı · 2. tur (canlı saha/altyapı açık) |
| [04 · Ücretsiz kullanım ve Plus](plan/04-plus.md) | Ücretsiz işlemleri korumak. Plus kullanıcısının sohbetten alıştığı ekranlara ulaşabilmesini sağlamak. | Medium | Ücretsiz taslak ve canlı Plus demosu çalışıyor. Gerçek defter üyeliği açık. |
| [05 · Türkçe asistan](plan/05-asistan.md) | “Bu hafta en çok kim gelmedi?” sorusuna örnek defterden doğrulanabilir bir yanıt almak. | Medium | Yerel asistan örnek defterde çalışıyor. Harici model kararı açık. |
| [06 · Bildirim ve üyelik](plan/06-hizmetler.md) | Otomatik mesaj ve abonelik için neyi hazır bir hizmete bırakabileceğimize karar vermek. | Low | Yerel test sunucusu doğrulandı. Sağlayıcı bağlantıları açık. |
| [07 · Arayüz](plan/07-arayuz.md) | Klasik görünüm, AI görünümü, izin, geçmiş, çıktı ve tercihleri sadeleştirmek. | Medium | Çalışma kopyasında uygulandı. 224 birim ve 20 tarayıcı testi geçti. |
| [Sunum revizyonu](plan/sunum.md) | Konuşmayı destekleyen yeni sahneleri ve prova metnini teslim etmek. | — | 42 sahne, çevrimdışı HTML, sunum PDF'i ve prova PDF'i doğrulandı. |

Yerel Plus demosu `npm run dev:plus` ile açılır. `/demo/plus` örnek İBKK defterini, `/demo` klasik kullanımı gösterir.

## Yeni kararlar

- 03 · Listeyi kaydetmeden önce değişiklikleri ve hataları göster.
- 04 · Profil → Sıkça Sorulan Sorular. Ücretsiz ve Plus kullanıcılarına açık.
- 05 · Fotoğraftan eski kayıt aktarımı ileride ele alınacak. Okunamayan hücreye durum atama.

## AGY ile çalışma düzeni

Görevin gerektirdiği yöntemi seç. AGY kullanıldığında yalnız onaylanan işi ve ilgili dosyaları aktar. Daha önce verilmiş onayı tekrar isteme. Kapsam genişlerse yeni kısmı önce konuş.

- Her görevde önce “Nereden başlamalı?” bölümündeki ilk dosyaya bak. Dosya yolları başlangıç noktasıdır. Bir dosyanın listelenmesi değiştirme izni vermez. Taşındıysa işlev adıyla bul.
- Kod örnekleri davranışı ve okuma biçimini gösterir. Önce gerçek tipleri ve çağıran kodu kontrol et. Mevcut işlevi kullan. Örnekle kod çelişiyorsa farkı ve kararını raporla. Sadece örneğe uymak için yeni katman kurma.
- Testte önce beklenen sonucu açıkla. Uygulamadan sonra aynı örneği yeniden sına. Bir sonraki konuşmaya yalnız değişen dosyaları, kanıtı ve açık kalan kararı aktar.
- Sırayla 01 → 02 → 03 → 04 → 05 → 06. Aynı anda tek görev, her görevde yeni AGY konuşması. Dosyanın sonundaki promptu ve kullanıcının onayladığı kapsamı ilet. 06 yalnız tasarım çalışmasıdır.
- Görevin uygulama ayrıntılarındaki model kimliğini kullan. Yalnız Neon Low ve Medium. Model yoksa bildir. High veya XHigh kullanma.
- Özel raporları, öğrenci kayıtlarını ve gizli değerleri ajan bağlamına alma. Mevcut kullanıcı değişikliklerini koru. Yayın, push, dış mesaj, ödeme ve hesap değişikliği yapma.
- Kod değişirse AGENTS.md doğrulamalarını çalıştır. Hata halinde önce bu görevdeki nedeni düzelt ve yeniden sına. Kapsam dışı engelde dur. Çıktıda kısa rapor ve ilgili dosya yolları yeterli. Tüm kodu veya günlükleri aktarma.
- Bir sonraki adımdan önce ilgili farkı, test sonucunu ve eksikleri kontrol et. Rapor tek başına kabul sayılmaz. Sonunda tüm adımları kullanıcıyla birlikte değerlendir.

## Sonraya kalanlar

- **eyoklama.ai ön araştırması (22 Aralık 2026).** [IANA'nın gösterdiği .ai kayıt sorgusu](https://www.iana.org/domains/root/db/ai.html) eyoklama.ai için kayıt bulmadı, yoklama.ai için kayıt döndürdü. Satışa açık olma ve varsa özel fiyat satın alma ekranında teyit edilmeli. [Namecheap](https://www.namecheap.com/domains/registration/cctld/ai/) standart iki yıllık kayıt için 179,96 USD, iki yıllık yenileme için 229,96 USD listeliyor.
- **İsim kararı açık.** Adlar tek baştaki harfle ayrılıyor ve [yoklama.ai](https://yoklama.ai/basvuru.html) da öğretmenlere yoklama hizmeti sunuyor. Karıştırılma ihtimali için [TÜRKPATENT marka araştırması](https://www.turkpatent.gov.tr/research) sonucu incelenmeli. Bu turda kesin sicil sonucu doğrulanmadı.
- **Alan adı geçişi açık.** Yeni adresi [Google OAuth izinli web adreslerine](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid) ekleyip giriş ve dosya seçimi sınanmadan yönlendirme açma. Eski adreste cihazda kalmış yoklamaları eşleşen test hesabıyla kurtar. Yeni adreste bu yerel kayıtların kendiliğinden görünmesini bekleme. Mevcut adres ve alan adı ayarları korunuyor.

[Sunum notları](final/sunum.md) · [Teknik referans](docs/technical-reference.md)

## Yeni Codex konuşmasına devir promptu

```text
eYoklama projesini devral. Dizin /home/mehmedbaykan/codes/eyoklama.
AGENTS.md ve PLAN.md’yi oku. Görevlerin yalnız “Uygulama raporu” bölümlerini sırayla tara. İlk tamamlanmamış görevi aç. Rapor yoksa 01’de scripts/check-architecture.mjs ile başla.

Git durumuna ve ilgili dosyalara bak. Son raporu gerçek kod ve testlerle karşılaştır. Örneklerden beklenen davranışı çıkar. Çelişki varsa belirt.

İlk yanıtında bulguyu, en küçük değişikliği, riskini ve nasıl sınayacağını kısaca anlat. Açık onayım olmadan dosya değiştirme veya ajan başlatma.

Onaydan sonra yalnız kararlaştırdığımız işi yap. AGY için ilgili görev promptunu ve belirtilen Neon Low veya Medium modelini kullan. AGY yoksa işi devralmadan önce haber ver.

Mevcut değişiklikleri ve izlenmeyen dosyaları koru. Örnek veri kullan. Özel kayıtları ve sırları aktarma. Commit, push, yayın veya gerçek gönderim yapma.

Değişiklikleri ve testleri doğrula. Kısa raporu görev dosyasına işle. Kalan riski ve sonraki tek adımı bildir. Sonraki görevi başlatma.
```
