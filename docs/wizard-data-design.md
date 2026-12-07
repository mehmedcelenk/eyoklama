# Kurulum verileri: kimlik ve kaynak tasarımı

Bu belge uygulanmış bir geçiş değildir. PLAN.md ve AGENTS.md mevcut tabloda A sütununu zorunlu öğrenci numarası olarak tanımlar; aşağıdaki kimlik değişikliği bu sözleşme açıkça değiştirilmeden uygulanmamalıdır.

## Mevcut sözleşme ve etkiler

- `wizard-model.ts` numara seçilmediğinde `OGR-<satır>` üretir. Bu değer satır ekleme, silme veya taşıma sonrasında aynı kişiyi güvenle tanımlamaz. Elle yapıştırılan numarasız satırlar da sıraya göre numaralandırılır.
- `sheets-create.ts` A sütununa `studentNo` yazar; `sheets-io.ts` oturum işaretlerini bu değerle okur ve kaydeder. `take-attendance.ts` ve çevrimdışı kuyruk aynı anahtarı kullanır.
- `sheets-diff.ts` ekleme, ad değişikliği, grup değiştirme ve eski grupta pasife alma / dönülen grupta yeniden aktifleştirmeyi numara üzerinden eşleştirir. Kimliğin değişmesi yeni kişi ve kayıp kişi gibi görünür.
- `sheets-matrix.ts` özette öğrencileri numarayla birleştirir; COUNTIF formülleri grup satırlarına bağlıdır. `matrix-history-bridge.ts` numarayı dışa aktarılan kayıtların `studentId` değerine dönüştürür; PDF/CSV motorları bu kimlikle geçmişi gruplayabilir.
- Eski kaynak eşleştirmeleri tek dosya, sayfa ve sütun kümesidir. Yeni eşleştirmeler isteğe bağlı ek kaynak bilgileri saklar. Aralığın içindeki tekil seçimler ve çıkarılan satırlar saklanmaz; bağlı oluşturma yeniden üretilemeyen seçimleri durdurur.

## Önerilen sürümlü geçiş

1. Önce ürün sözleşmesinde değişiklik kararı alın. Yeni şemada değişmez, rastgele üretilmiş `studentId` ile isteğe bağlı, kullanıcıya gösterilen `studentNo` ayrı alanlar olsun. Kimlik satır numarasından veya isimden türetilmesin. Tüm grup satırları ve durum kayıtları aynı kimliği kullansın.
2. Eski dosyaları değiştirmeden okuyabilen sürümlü adaptör ekleyin. Eski numarayı kayıtların eski anahtarı olarak koruyun; çakışma ve boş değerleri tarayın. Geçiş önizlemesinde her eski numara için bir kez rastgele kimlik üretip korunan eşleme tablosuna yazın. Tekrar çalıştırma aynı eşlemeyi kullanmalı, yarım kalan geçiş güvenle yeniden denenebilmelidir. Yedek ve kullanıcı onayı olmadan eski satır veya geçmiş sütunları değiştirilmemeli.
3. Yeni şemanın kimlik ve isteğe bağlı numara sütunları, özet formülleri, okuma/yazma, offline kuyruk, geçmiş köprüsü ve PDF/CSV/Word anahtarları birlikte sürümlendirilmeli. Grup değişiminde aynı kimlik eski grupta pasif, yeni grupta aktif olmalı; dönüşte aynı eski satır etkinleşmeli. Mevcut ve geçmiş raporlar geçiş öncesi/sonrası karşılaştırılmalı.
4. Kaynaktaki kişiyi sonraki okumada bulmak için açık, benzersiz ve değişmeyen bir ortak kaynak anahtarı gerekir. Böyle bir anahtar yoksa yeni kimlik dosyada saklanabilir, ancak kaynak satırlarının sonradan hangisine ait olduğu otomatik tahmin edilmemeli; kullanıcıya tek tek eşleştirme ve yeni kişi kararı sunulmalı. Eski `OGR-<satır>` değerleri güvenilir eşleşme kanıtı sayılmamalı.

## Birden fazla kaynak

Kurulumda ek tabloların dosya kimliği, MIME türü, sayfası, seçili satırları ve iki açık ortak anahtar sütunu metadata içinde saklanır. Seçilen alanlar birleştirilmiş sütun konumları olarak tutulur. `drive.file` kapsamı genişletilmez; kaynaklar okunur, `.xlsx` için geçici kopya temizlenir. Ek kaynakların ortak anahtarı ilk tabloda veya daha önce eklenmiş bir tabloda seçilebilir; güncellemede zincir aynı sırayla yeniden kurulur. Her kaynak anahtarı baştaki ve sondaki boşluklar dışında birebir karşılaştırılır; boş, yinelenen ve karşılıksız anahtarlar gösterilir ve yazım durur. Satır sırası veya benzer isimle tahmin yapılmaz. Güncellemede kaynaklar yeniden okunur ve eşleştirilir; erişim kaybı veya eşleşme hatasında önceki fark listesi temizlenir. Yeni kurulumlarda başlık seçilmişse ilk tablodaki seçili alanların ve ek tablolardaki kayıtlı başlıkların beklenmedik değişimi güncellemeyi durdurur; eski başlık kaydı bulunmayan dosyalar önceki davranışla okunur. Başlıksız kaynaklarda sütunların yer değiştirmesi otomatik olarak güvenilir biçimde algılanamaz; kullanıcı kaynak sütunlarının sırasını korumalıdır.

Mevcut tabloya eklenen gruplar ve birden fazla ayrı yoklama bloğu için kaynak eşleştirmeleri henüz bağımsız saklanamadığından bağlı kurulum bu durumlarda durdurulur; kullanıcı tek seferlik aktarım seçebilir.

## Sıralama ve güvenli sınır

Mevcut öğrenci numarası tercihi sayısal sıralanır ve yoklama görünümünde uygulanır. Geçmiş işaretleri satır konumlarına bağlı olduğundan, ilk üç sütunu tek başına yeniden sıralamak geçmişi başka öğrencilere bağlar; mevcut satırlar fiziksel olarak yeniden düzenlenmemelidir. Çok ölçütlü sıralama için sürümlü tercihte birincil alan ve tür, ikincil ad-soyad sırası ve boş değerlerin sonda olması saklanmalı. Türkçe `Intl.Collator` ile sayısal karşılaştırma kullanılmalı; eşitlikte özgün sıra korunmalı. Kaynak değerleri yeni tabloda kalıcı ve güncellemede yeniden üretilebilir biçimde saklanmadan sütuna göre sıralama sözü verilemez. Eski `sortMode` değerleri olduğu gibi okunmalı ve varsayılan davranışları korunmalıdır.

Kaynak aralığının altında yeni bir satırın aynı listeye mi yoksa başka bir bloğa mı ait olduğu mevcut metadata'dan kesin çıkarılamaz. Yeni bağlantılarda sınır sabit tutulur ve kullanıcıya açıklanır. Güvenilir otomatik genişleme için kullanıcı tarafından tanımlanan ve kaynakta korunabilen açık bir liste sınırı ile sınır kaybolduğunda durduran doğrulama gerekir; boş satır veya benzer isim tahmini yeterli değildir.
