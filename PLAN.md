# eYoklama v4.0 — Nihai Ürün & Teknik Ana Plan (`PLAN.md`)

> **Durum:** Kilitli Mimari & Tasarım Referansı (Kodlamaya Başlamadan Önce Donduruldu)  
> **Canlı Yayın Adresi:** `https://eyoklama.surge.sh` (Geliştirme: `http://localhost:5173`)  
> **Felsefe:** En basit, en sarsılmaz, en az kodlu, en yüksek UX kaliteli yoklama operatör ve raporlama aracı.

---

## 1. Değişmez Teknik İlkeler

1. **Saf TypeScript + Native DOM + Vite + PWA + Vitest:**
   - React, Vue, Svelte veya ağır UI framework'leri **yasak**.
   - `src/` içindeki hiçbir dosya **350 satırı** aşamaz (`npm run check:arch`).
   - Katı 4 katmanlı tek yönlü bağımlılık: `app (3) → features (2) → data (1) → shared (0)` ve 0 döngüsel bağımlılık.
   - `index.html` ve şablonlarda **0 inline event handler**; tüm etkileşim merkezi `data-action` delegasyonu ile.
2. **Sıfır Custom Backend / Veritabanı / Ara Katman:**
   - Supabase / SQL **yok**.
   - Google Classroom zorunluluğu **yok** *(mevcut `classroom.ts` / `classroom-loader.ts` kodları temizlenecek)*.
   - Google Forms **yok**, Google Apps Script **yok**, Cloudflare Worker/KV **yok** *(v1'de sıfır sunucu)*.
3. **Sıfır Rol Ayrımı:**
   - Uygulama içinde `müdür / hoca` yetki veya rol tablosu **yok**.
   - Erişim yetkisi Google Drive dosya sahipliği ve paylaşımı üzerinden doğal olarak yürür.
4. **Tek Giriş & Dar Google OAuth İzni (Zero Sensitive Scopes):**
   - Giriş ekranında sadece **"Google ile Giriş Yap"** butonu *(şifre, PIN, T.C., telefon, onay kuyruğu yok)*.
   - İstenen kapsamlar: yalnızca temel kimlik (`openid email profile`) + **`https://www.googleapis.com/auth/drive.file`** + **Google Picker**.
   - **Gerekli Ortam Değişkenleri (`.env.local`):**
     - `VITE_GOOGLE_CLIENT_ID` *(OAuth 2.0 Web Client ID — izinli originler: `http://localhost:5173`, `https://eyoklama.surge.sh`)*
     - `VITE_GOOGLE_API_KEY` *(Google Picker API için — sadece bu domainlerle kısıtlı)*
     - `VITE_GOOGLE_APP_ID` *(Google Cloud Proje Numarası — Picker için)*
   - Geniş `spreadsheets`, `drive`, `drive.readonly` ve `classroom.*` izinleri **istenmez** → Google'ın ağır Hassas/Kısıtlı OAuth doğrulama ve CASA denetim duvarına takılmaz.

---

## 2. Veri ve Dosya Mimarisi (İki Ayrı Dosya İlkesi)

### 2.1. İki Dosya Ayrımı
| Dosya | Sahibi / Gizlilik | Uygulamanın Yetkisi | Amacı |
| :--- | :--- | :--- | :--- |
| **Kaynak Dosya** *(Opsiyonel — Kurumun mevcut Sheet'i)* | Yalnızca kurumda/müdürde gizli kalır | **Salt-okunur** *(asla yazılmaz)* | Okulun halihazırdaki öğrenci/veli/ödeme dosyasından yalnızca seçilen sütunları okur; özel sekmeler asla hocalarla paylaşılmaz. |
| **eYoklama Dosyası** (`eYoklama — [Ad]`) | Uygulama tarafından sıfırdan oluşturulur | Okuma + Yazma + Paylaşım (`drive.file`) | Temiz, standart, korumalı yoklama defteri. Hocalarla **yalnızca bu dosya** paylaşılır. |

*(Kaynak Sheet kullanmak istemeyen bireysel hoca/kurum, uygulama içinden **elle tek tek** veya **liste yapıştırarak** doğrudan eYoklama Dosyası oluşturabilir.)*

### 2.2. eYoklama Dosyası — Kağıt Defter (Matris) Şeması
- **İlk Sekme — `Öğrenci Özeti` *(Salt-Okunur, Otomatik Formüllü)*:**
  - Defterin en başında sade, **6 sütunluk** canlı özet tablosu bulunur:
    `ÖğrenciNo | İsim | Güncel Grup | Toplam Var (+) | Toplam Yok (-) | Toplam İzinli (i)`
  - Toplam sütunları kopya veri değildir — **Google Sheets'in kendi `COUNTIF` formülleriyle** açık uçlu satır aralığı (`'2A'!D5:5`, tek tırnaklar `''` kaçışlı) kullanılarak tüm yoklama sekmelerinden o `ÖğrenciNo` için canlı toplanır. Sekme sağa doğru kaç sütun genişlerse genişlesin formül kırılmaz; müdür bir sınıf sekmesinde `-` hücresini `i` yaptığı anda bu özet sekmesi kendiliğinden anında güncellenir *(çift veri / senkron bozulması riski = 0)*.
- **Yoklama Sekmeleri (Tek Gerçek Kaynak):** Her **Yoklama** *(öğrenci grubu / sınıf)* için **1 sekme** açılır.
  - Her sekmeye Google Sheets'in görünmez **`DeveloperMetadata`** etiketi (`yoklamaId`) yapıştırılır → sekme adı sonradan değiştirilse bile uygulama sekmeyi kaybetmez.
  - **Çoklu ders kuralı (Örn. 5 sınıf × 10 ders):** Aynı öğrenci grubunda farklı dersler işleniyorsa 50 ayrı sekme açılmaz; o grup tek sekmede tutulur, her yoklama sütununun başlığında **`Tarih · Saat` + `Ders Adı`** yazar. Farklı öğrenci grupları (örn. ayrı kurs/etüt grupları) kendi ayrı yoklama sekmesine sahip olur.
- **Sütun Yapısı (Her Yoklama Sekmesinde Standart):**
  - **Sütun A (Gizli & Korumalı):** `ÖğrenciNo` — **Kesinlikle zorunlu**, benzersiz sabit kimlik.
  - **Sütun B (Dondurulmuş & Korumalı Başlık):** `İsimler` — Öğrenci Adı Soyadı.
  - **Sütun C (Gizli & Korumalı):** `Durum` — `aktif` veya `pasif` *(ayrılan/sınıfı değişen öğrenci eski sekmeden asla silinmez; `pasif` yapılır, Google Sheets'te satırı soluk gri görünür — isteğe bağlı gizlenir — ve hocanın yoklama alma ekranında asla görünmez; eski PDF ve Sheet geçmişi eksiksiz korunur)*.
  - **Sütun D+ (1. Satır Başlık):** Yoklama oturumu başlığı **yıl dahil** yazılır (`22.11.2026 · 09:15` veya `22.11.2026 · 09:15 · Matematik`), isteğe bağlı hücre notunda yoklamayı alan hoca adı *(iki takvim yılına yayılan eğitim yılında tarih/PDF filtresi asla karışmaz)*.
  - **Yoklama Hücreleri:** Katı açılır liste (`DataValidation: strict`) ile yalnızca **`+`** *(Var)*, **`-`** *(Yok)*, **`i`** *(İzinli)* + koşullu renklendirme *(Yeşil `+`, Kırmızı `-`, Turuncu `i`)*.
- **Grup / Sınıf Değişikliği Kuralı (`2A → 2B`):**
  - Öğrencinin eski yoklamaları asla taşınmaz/silinmez *(farklı sınıfların geçmiş ders saatleri farklıdır)*.
  - Eski sekmede (`2A`) öğrenci `pasif` işaretlenir *(Sheets'te soluk gri, hocanın ekranında gizli)*; yeni sekmede (`2B`) **aynı `ÖğrenciNo`** ile `aktif` satır olarak sıfırdan başlar *(geçmiş sütunları boş `·` kalır)*. İki sekmede de aynı `ÖğrenciNo` bulunduğu için `Öğrenci Özeti` sekmesindeki formüller ve dönem raporları ikisini otomatik birleştirir.
  - **Yeniden Aktifleştirme (`pasif → aktif`):** Ayrılmış veya başka gruba geçmiş bir öğrenci tekrar eski sekmesine geri dönerse aynı sekmede aynı `ÖğrenciNo` için yeni satır **açılmaz**, mevcut `pasif` satır yeniden **`aktif`** yapılır *(eski ve yeni kayıtlar tek satırda kesintisiz devam eder)*.
- **Konfigürasyon Sekmesi (`_eYoklamaMeta` — Gizli & Korumalı):**
  - Defter adı, bağlı kaynak dosya ID'si, hatırlanan sekme/aralık/sütun eşleştirmesi, seçilen **öğrenci sıralama tercihi** (`alfabetik` / `ogrenci_no` / `kaynak_sira`) ve isteğe bağlı ders etiketleri burada saklanır.
- **Otomatik Sütun Genişletme (`Z` Sınırı Koruması):**
  - Google Sheets yeni sekmeleri varsayılan 26 sütun (`A`–`Z`) açar. Yazıcı modül, boş sütun kalmadığında otomatik **`+50` sütun genişletir (`appendDimension`)** ve katı `+ / - / i` dropdown + renk kurallarını yeni sütunlara da uygular *(24. yoklamada hata vermez)*.
- **Cihazlar Arası Otomatik Defter Kurtarma (`appProperties`):**
  - Oluşturulan her eYoklama dosyasına görünmez `appProperties: { eyoklama: 'true' }` etiketi konur.
  - `drive.file` izni, kullanıcının bu uygulamayla oluşturduğu veya daha önce Picker'dan 1 kez açtığı dosyaları `files.list` ile otomatik listelemeye izin verir → Kullanıcı yeni telefona geçse veya tarayıcı önbelleğini temizlese bile Google ile girdiği an **tüm defterleri otomatik geri gelir**.
- **Salt-Okunur (Görüntüleyici) Yetki Desteği:**
  - Google Drive API'den gelen `ownedByMe` ve `capabilities.canEdit` alanlarına göre: Dosyada yalnızca **Görüntüleyici (`reader`)** yetkisi olan kullanıcıda (örn. sadece çıktı alan yetkili/müfettiş) **"Kaydet"** düğmesi gizlenir, **"Çıktı Al"** sekmesi sorunsuz çalışır (`403` hatası vermez).

---

## 3. Ana Giriş & İlk Eylem Kartları

Google ile giriş sonrası boş durumda (veya Ayarlar'dan yeni eklerken) kullanıcıya açıklayıcı **2 net kart** sunulur:

1. **`+ Yoklama Oluştur`**
   - *Açıklama:* *"Sıfırdan yeni yoklama defteri kurmak veya mevcut öğrenci listenizi yüklemek istiyorsanız buraya tıklayın."*
2. **`+ Yoklama Bağla`**
   - *Açıklama:* *"Bir kurumun sizinle paylaştığı yoklamalara ulaşıp yoklama almak istiyorsanız buraya tıklayıp dosyayı seçin."*
   - Tıklandığında **Google Picker** doğrudan *"Benimle Paylaşılanlar"* görünümünde ve otomatik `eYoklama` arama filtresiyle açılır → hoca 1 kez (3 saniye) tıklar, uygulama dosyayı kalıcı olarak hatırlar.

---

## 4. Detaylı Kurulum Sihirbazı (`+ Yoklama Oluştur`)

Kullanıcı **`+ Yoklama Oluştur`** dediğinde 2 yol seçer:

### Yol A — Mevcut Google Sheet'ten Oluştur (Kurum / Hazır Liste)
1. **Adım 1 — Defter Adı & Kaynak Dosya Seçimi:**
   - Yoklama defterine ad verilir *(örn. `Atatürk Lisesi 2026-2027`)*.
   - **"Kaynak Sheet Seç"** butonu Google Picker'ı açar; kullanıcı okulun mevcut Google E-Tablolar dosyasını seçer *(çekirdek v1'de yalnızca yerel Google Sheets seçilir; `.xlsx` seçilirse net Türkçe yönlendirme gösterilir — otomatik `.xlsx` dönüştürme Faz 2E'de şemaya dokunmadan eklenir)*.
2. **Adım 2 — Sekme Seçimi:**
   - Uygulama kaynak dosyadaki sekmeleri listeler *(örn. `Öğrenciler`, `Öğretmenler`, `Ders Programı`)*; kullanıcı öğrenci listesinin olduğu sekmeyi seçer.
3. **Adım 3 — Görsel Aralık Seçimi (Başlangıç → Bitiş):**
   - Uygulama seçilen sekmenin ilk ~20–30 satırını tablo önizlemesi olarak gösterir *(üstte logo, boşluk veya birleşik başlık olan dağınık dosyalarda kırılmaması için)*.
   - Kullanıcı önizlemede **Başlangıç hücresine**, ardından **Bitiş hücresine** tıklar *(aralık görsel olarak vurgulanır)*.
   - Seçenek (varsayılan açık): *"Bitiş satırından sonra yeni eklenen dolu satırları da dahil et"* *(güncellemelerde yeni öğrencilerin dışarıda kalmaması için)*.
   - İlk satırın başlık satırı olup olmadığı tek tıkla belirtilir.
4. **Adım 4 — Sütun Eşleştirme:**
   - **Öğrenci No *(Zorunlu)*:** Hangi sütun? *(Boş veya tekrarlı numara varsa kırmızı uyarı verir ve ilerlemeye izin vermez.)*
   - **Ad ve Soyad:** Tek sütun (`Ad Soyad`) veya iki ayrı sütun (`Ad` + `Soyad`).
   - **Yoklama / Grup (Sınıf):** Hangi sütun? *(Her benzersiz değer için ayrı yoklama sekmesi açılır; tek sınıf varsa sabit grup adı girilebilir.)*
5. **Adım 5 — Sıralama & Paylaşım *(İsteğe Bağlı — Atlanabilir)*:**
   - **Öğrenci Sıralama Tercihi:** Yoklama ekranında öğrencilerin nasıl sıralanacağı seçilir: **Alfabetik (`Ad Soyad`, Türkçe)** · **Öğrenci No (küçükten büyüğe)** · **Kaynak Sheet Sırası**.
   - **Hoca / Yetkili Paylaşımı:** E-postalar alt alta/virgülle yapıştırılır *(veya kaynak dosyada Öğretmen E-postaları sekmesi/sütunu varsa oradan seçilir)* ve yetki tipi seçilir: **`Düzenleyen`** *(Hoca — yoklama alır)* veya **`Görüntüleyici`** *(Salt-okunur — yalnızca çıktı alır)*.
   - İsteğe bağlı: Kurumun sık kullandığı ders adları *(Matematik, Fizik, Türkçe...)* eklenebilir.
6. **Adım 6 — Önizleme, Hariç Tutma & Onay:**
   - Aktarılacak tüm öğrenciler, yoklama sekmeleri ve paylaşılacak kişiler listelenir (`104 · Ayşe Yılmaz · 2A`).
   - Kullanıcı son onayı vermeden önce bu önizleme listesinde **dilediği satırı tek tıkla çıkarabilir / hariç tutabilir (`✕`)** *(ör. alttaki "TOPLAM" satırı veya gereksiz ara satırlar)*.
   - *Kaynak tutarlılığı kuralı:* Ad/No/Grup düzeltmeleri kaynak Sheet'te yapılır *(böylece sonraki "Öğrenci Listesini Güncelle" işleminde çakışma oluşmaz; satır içi düzenleme yalnızca Yol B — Elle Oluşturma modunda yer alır)*.
   - Kalan seçili satırlarda eksik veya tekrarlı `ÖğrenciNo` varsa net şekilde işaretlenir.
   - **"Onayla ve Oluştur"** → eYoklama yeni korumalı `eYoklama — [Ad]` Google Sheet'ini oluşturur, tüm sekmeleri/korumaları/dropdown'ları kurar ve eklenen kişilere Google Drive API üzerinden **seçilen role göre (`Düzenleyen` / `Görüntüleyici`)** otomatik paylaşım yapar.
   - *(Not: Kaynak Sheet'teki **Eski Yoklama Geçmişini Aktarma** — sembol eşleştirme `+`/`-`/`i` — veri şemasına sıfır dokunan bağımsız modül olarak Faz 2E'de bu sihirbaza eklenir.)*

### Yol B — Sıfırdan Elle / Yapıştırarak Oluştur (Hazır Sheet Olmadan)
1. **Adım 1 — Defter Adı:** Örn. `Özel Derslerim` veya `9-A Matematik`.
2. **Adım 2 — Yoklama (Sınıf/Grup) & Öğrenci Ekleme:**
   - Yoklama adı girilir *(birden fazla yoklama grubu eklenebilir)*.
   - Öğrenciler **tek tek** (`Öğrenci No` + `Ad Soyad` ekle) veya **toplu yapıştırarak** (`101 Ayşe Yılmaz` şeklinde satır satır) girilir. **Öğrenci No zorunludur** *(istenirse otomatik ardışık numara önerisi sunulabilir, ama her satırın benzersiz numarası olur)*.
3. **Adım 3 — Hoca Paylaşımı *(İsteğe Bağlı)*:** Ortak hoca e-postaları eklenebilir.
4. **Adım 4 — Oluştur:** Korumalı `eYoklama — [Ad]` Sheet'i oluşturulur.

---

## 5. Kontrollü Öğrenci Listesi Güncelleme Akışı

Otomatik sessiz güncelleme **asla yapılmaz**. Kaynak listede değişiklik olduğunda yetkili **Ayarlar → "Öğrenci Listesini Güncelle"** butonuna basar:

1. **Hatırlanan Kurulum Kontrolü:**
   - Kaynak dosya, sekme, aralık ve sütun eşleştirmeleri otomatik yüklenir.
   - Üst çubukta her zaman şu 3 eylem bulunur:
     - **`Sütun Değiştir`** *(mevcut bir alanın sütununu yeniden seç)*
     - **`Sütun Ekle`** *(yeni bir alan veya geçmiş sütun ekle)*
     - **`Tek Seferlik Öğrenci Ekle`** *(kaynak Sheet'e dokunmadan doğrudan yoklama defterine öğrenci ekle)*
2. **Hata ve Güvenlik Denetimi (Tahmin Etmez!):**
   - Sekme silinmiş/bulunamıyorsa, eşleşen sütun kaybolmuşsa, kaynak dosyaya erişim kalkmışsa, boş veya tekrarlı `Öğrenci No` varsa veya beklenmedik oranda toplu öğrenci kaybı tespit edilirse işlemi durdurur ve açıkça düzeltme ister.
3. **Tek Tek & Toplu Fark Önizlemesi:**
   - Her değişiklik isim ve numarasıyla ayrı satır olarak gösterilir:
     - `[✓] + Yeni öğrenci: 148 · Zeynep Arslan (2A)`
     - `[✓] ♻️ Yeniden aktif: 104 · Ayşe Demir (2A — pasif satır tekrar aktifleştirilir)`
     - `[✓] ✎ İsim değişti: 104 · Ayşe Yılmaz → Ayşe Demir (2A)`
     - `[✓] ↪ Grup değişti: 112 · Ali Kaya (2A [pasif] → 2B [aktif])`
     - `[ ] ? Kaynakta bulunamıyor: 109 · Can Öztürk (2A) — pasife al (eski yoklamalar silinmez)` *(güvenlik için varsayılan işaretsiz)*
   - Kullanıcı **tek tek onaylayabilir** veya **"Tümünü Seç"** deyip **"Seçilenleri Uygula"** butonuyla günceller.

---

## 6. Günlük Kullanım, Yoklama Alma & Çıktı Motoru

### 6.1. Çoklu Defter & Vekil Hoca
- Hoca tek Google hesabıyla birden fazla eYoklama defteri (`X Okulu`, `Y Okulu`, `Şahsi Dersler`) bağlayıp üst seçiciden 1 dokunuşla geçer.
- Öğretmen–ders kısıtlaması yok: Hoca kendi yoklamalarını **yıldızlar (★)** → en üstte görünür; vekil olarak başka bir sınıfa girdiğinde tüm okul yoklamaları hemen altında/aramada hazırdır.

### 6.2. Yoklama Alma Ekranı (Gelene Tıkla · İzinliye Çift Tıkla)
- Bir yoklama kartına dokunulunca yalnızca o sekmenin `aktif` öğrencileri açılır:
  - **Varsayılan durum: `-` (Yok)** — *Gelmeyene hiç tıklanmaz!*
  - **1. Tıklama: `+` (Var)** — *Gelene 1 kez tıklanır!*
  - **2. Tıklama / Çift Tıklama: `i` (İzinli)** — *İzinliye 2. kez tıklanır!*
  - **3. Tıklama:** Tekrar `-` (Yok) durumuna döner *(yanlış dokunuşu geri almak için)*.
- **Hız Araçları:**
  - Üstte **"Tümünü Var (+)" / "Tümünü Sıfırla (-)"** düğmesi *(kalabalık sınıfta az kişi yoksa tek tıkla hepsini `+` yapıp sadece gelmeyenleri `-` yapmak için)*.
  - Kalabalık sınıflar için ufak **hızlı isim arama kutusu**.
  - **Tarih & Saat alanı:** Varsayılan **"Şu an"** gelir; üzerine dokunup **geçmiş tarih/saat seçilebilir** *(kağıt yoklamayı sonradan girmek için)*.
  - İsteğe bağlı **Ders Adı / Kısa Not** alanı *(varsa kayıtlı ders etiketlerinden hızlı seçim)*.
- **Yarım Kalan Taslak Yok:** Yoklama zaten 3–5 saniye sürdüğü için karmaşık yarım kalan taslak / devam et kartları tutulmaz *(kod yalın kalır)*.
- **"Kaydet" ve Güvenlik Korumaları:**
  - **Çift kayıt koruması:** Kaydet sırasında buton kilitlenir (`Kaydediliyor...`); ayrıca son 3 dakika içinde aynı yoklamaya zaten kayıt atıldıysa *"Az önce zaten kaydedildi, yeni ders olarak tekrar eklensin mi?"* onayı sorulur.
  - **1 saatlik Google token dolması (`401`) koruması:** Kaydedilemeyen yoklama önce cihazda korunur; ekranda 1 tık **"Oturumu Yenile ve Kaydet"** çıkar → Google oturumu yenilenir ve yoklama kaybolmadan Sheet'e yazılır.
  - **Çevrimdışı yedek:** İnternet yoksa kaydedilmeye çalışılan yoklama cihazda (`localStorage` bekleyen kuyruk) saklanır, bağlantı gelince gönderilir.
- **Kayıt Sonrası Anlık Mini Çubuk:** Kaydeder kaydetmez ekranda tek tık **"WhatsApp Kopyala"** ve **"PDF İndir"** kısayolları çıkar.

### 6.3. İnceleme, Düzeltme ve Çıktı Motoru
- Ayrı ağır bir "Geçmiş Düzenleme Ekranı" **yok**; geçmiş kayıtları incelemek veya düzeltmek için **"Google Sheet'te Aç"** bağlantısı kullanılır *(katı `+ / - / i` dropdown + Google Sürüm Geçmişi)*.
- Korunan `src/features/history/` çıktı motoru **Çıktı Al** sekmesinde yaşar:
  - **Filtre:** Tarih aralığı (`Bugün` / `Bu Hafta` / `Bu Ay` / `Özel Aralık`) + Yoklama seçimi (`Tümü` veya tek yoklama).
  - **Çıktılar:** Tek Ders PDF, Günlük Özet PDF, Aylık Matris PDF, Elle Doldurmalık **Boş Yedek PDF**, Excel (`.csv`), Word (`.doc`), WhatsApp / Pano Kopyala.
  - **Pasif Öğrenci Çıktı Kuralı:**
    - *Geçmiş PDF / Excel / Word raporlarında:* Seçilen tarih aralığında **en az 1 yoklama kaydı bulunan** `pasif` öğrenciler raporda **görünür** *(tarihî doğruluk için)*.
    - *Elle doldurmalık Boş Yedek PDF'te:* Yalnızca **`aktif`** öğrenciler **görünür** *(ayrılan öğrenci boş yoklama kağıdında yer almaz)*.

### 6.4. Görsel Tema
- Şimdilik yalnızca mevcut sade **karanlık tema (Dark Mode)** korunur *(ekstra tema geçişi / CSS yükü yok)*.

---

## 7. Ekran Haritası (3 Sekme + Giriş)

- **Giriş Ekranı:** Logo + tek **"Google ile Giriş Yap"** düğmesi.
- **1. Yoklamalar *(Ana Ekran)*:** Aktif defter seçici · Yıldızlı (★) yoklamalar · Tüm yoklamalar (+ hızlı arama) → Dokununca **Yoklama Alma Ekranı**.
- **2. Çıktı Al:** Tarih aralığı + Yoklama seçimi → PDF / Aylık Matris / Boş Yedek PDF / Excel / Word / WhatsApp Kopyala.
- **3. Ayarlar:**
  - *Herkeste:* Google hesap bilgisi & Çıkış · **`+ Yoklama Oluştur`** · **`+ Yoklama Bağla`** · **"Google Sheet'te Aç"**.
  - *Aktif defterin sahibi (oluşturan) ise:* **"Öğrenci Listesini Güncelle"** *(diff + Sütun Değiştir / Ekle / Tek Seferlik Öğrenci Ekle)* · **"+ Deftere Yeni Grup (Sekme) Ekle"** *(mevcut defter içine yeni sınıf/grup ekleme)* · **Paylaşım Yönet** *(yeni `Düzenleyen` veya `Görüntüleyici` e-posta ekle, mevcut kişileri listele ve tek tık **"Erişimi Kaldır"**)* · **Sıralama Tercihi & Ders Etiketleri**.
  - *Aktif defter paylaşılan (bağlanan) dosya ise:* Defterden ayrıl *(cihaz listesinden kaldır)*.

---

## 8. Uygulama Fazları (Bozmadan İlerleme Sırası)

1. **Faz 2A — Temizlik & Altyapı:**
   - Mevcut Classroom kodlarını (`classroom.ts`, `classroom-loader.ts`) temizle; `auth.ts` kapsamlarını yalnızca `openid email profile` + `drive.file` yap.
   - `AGENTS.md`, `.agents/rules/architecture.md`, `.agents/rules/state.md` dosyalarını bu `PLAN.md` ile birebir hizala *(tamamlandı)*.
2. **Faz 2B — Google Picker, Sheets & Drive Paylaşım Katmanı (`src/data/google/`):**
   - `picker.ts` (filtreli Google Picker), `sheets-create.ts` (matris şema + `Öğrenci Özeti` `COUNTIF` + korumalar + `DeveloperMetadata`), `sheets-io.ts` (okuma/sütun yazma + `+50` genişletme), `drive.ts` (`appProperties` keşif + `Düzenleyen`/`Görüntüleyici` paylaşım & kaldırma).
3. **Faz 2C — Kurulum Sihirbazı (`+ Yoklama Oluştur` / `+ Yoklama Bağla`):**
   - Yol A (Kaynak Google Sheet + Görsel Başlangıç/Bitiş Aralık Seçici + Sütun Eşleştirme + Sıralama & Paylaşım + Satır Çıkarılabilir Önizleme) ve Yol B (Sıfırdan Elle/Yapıştırarak).
4. **Faz 2D — 3 Saniyelik Yoklama Alma + Onaylı Güncelleme + Çıktı Al:**
   - Varsayılan `-`, 1. tık `+`, 2. tık `i`, "Tümünü Var (+)", hızlı arama, düzenlenebilir tarih-saat, 3 dk çift kayıt koruması, `401` yenile-kaydet, çevrimdışı kuyruk + kayıt sonrası mini çubuk.
   - Diff önizlemeli güncelleme ekranı (`pasif → aktif` dahil, `Sütun Değiştir / Ekle / Tek Seferlik Öğrenci Ekle`).
   - Mevcut `src/features/history/` motorunun yeni `Çıktı Al` sekmesine bağlanması *(pasif öğrenci çıktı kurallarıyla)*.
5. **Faz 2E — Bağımsız İçe Aktarma Eklentileri *(v1.1 — Çekirdek sonrası, şemaya sıfır dokunuş)*:**
   - **Eski Yoklama Geçmişini Sheet'ten İçe Aktarma (`legacy-import.ts`):** Tarih sütunları + `+`/`-`/`i` sembol eşleştirme.
   - **`.xlsx` Otomatik Dönüştürme:** Orijinal `.xlsx` ID'sini `_eYoklamaMeta`'da saklayarak Drive `files.copy` ile geçici Google Sheets kopyası üzerinden okuma ve kopyayı temizleme.
6. **Faz 3 *(İlerisi / Opsiyonel — v1.2)*:**
   - **Kağıt Yoklama Fotoğrafından OCR / AI ile Geçmiş Aktarma:** Vision AI API gerektirdiğinden *(API anahtarı güvenliği ve maliyet nedeniyle)* çekirdek sıfır-backend v1 tamamlandıktan sonra ayrı opsiyonel eklenti olarak değerlendirilecektir.
