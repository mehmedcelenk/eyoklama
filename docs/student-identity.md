# Öğrenci kimliği ve kaynak tasarımı

Bu belge mevcut kod davranışını ve olası sürümlü şema geçiş önerisini birbirinden ayırır. `PLAN.md` ve `AGENTS.md` mevcut tabloda A sütununu zorunlu `ÖğrenciNo` olarak tanımlar; bu sözleşme açıkça değişmeden şema değişikliği yapılmaz.

## Mevcut kod davranışı (uygulanmış durum)

- **Numara üretimi ve çakışma önleme:** `src/features/classes/wizard-model.ts` numara sütunu seçilmediğinde satır numarasına göre `OGR-<satır>` üretir; elle yapıştırılan numarasız satırlar da sıraya göre numaralandırılır. Birden fazla yoklama bloğu eklendiğinde veya mevcut deftere ekleme yapıldığında `src/features/classes/wizard-id-safety.ts` içindeki `disambiguateGeneratedIds` bu değerleri `<GRUP>-<satır>` biçimine çevirerek bloklar arası çakışmayı önler. Yine de satır ekleme/silme/taşıma sonrası aynı kişiyi güvenle izlemez.
- **Matris okuma/yazma ve fark hesabı:** `sheets-create.ts`, `sheets-io.ts`, `take-attendance.ts`, `sheets-diff.ts`, `sheets-matrix.ts` ve `matrix-history-bridge.ts` öğrenci eşleştirmesini A sütunundaki `studentNo` üzerinden yürütür. Grup değişiminde eski satır `pasif` kalır, yeni grupta aynı `studentNo` ile `aktif` satır açılır.
- **Çoklu kaynak:** Ek tabloların dosya kimliği, MIME türü, sayfası, seçili satırları ve ortak anahtar sütunları `_eYoklamaMeta` içinde saklanır (`drive.file` kapsamı genişletilmez). Anahtarlar kenar boşlukları temizlenerek birebir eşleştirilir; boş, yinelenen veya karşılıksız anahtarlarda yazım durur. Başlıklı kaynaklarda seçili başlık değişirse güncelleme durdurulur; mevcut deftere eklenen gruplar ve çoklu ayrı bloklar için bağlı güncelleme durdurulur (tek seferlik aktarım önerilir).
- **Sıralama ve aralık sınırı:** `sortMode` yalnızca yoklama görünümünde uygulanır; geçmiş işaretleri satır konumlarına bağlı olduğundan ilk üç sütun fiziksel olarak yeniden sıralanmaz. Yeni bağlantılarda kaynak satır aralığı sabit tutulur.

## Önerilen sürümlü geçiş (henüz uygulanmadı)

1. **Ayrık kimlik alanı:** Değişmez rastgele `studentId` ile isteğe bağlı görünen `studentNo` alanlarını ayır; kimliği satır numarasından veya isimden türetme.
2. **Geriye uyumlu adaptör:** Eski defterleri bozmadan okuyabilen sürümlü adaptör ekle; geçiş önizlemesinde eski `studentNo` değerlerini bir kez rastgele kimliğe eşle ve kullanıcı onayı olmadan eski sütunlara dokunma.
3. **Uçtan uca sürümleme:** Özet formülleri, okuma/yazma, çevrimdışı kuyruk, geçmiş köprüsü ve PDF/CSV/Word anahtarlarını birlikte sürümle.
4. **Kaynak eşleştirme ve sınır:** Açık ortak anahtar olmayan kaynaklarda `OGR-<satır>` değerleriyle otomatik eşleştirme yapma; kullanıcıya tek tek eşleştirme/yeni kişi kararı sun ve otomatik genişleme için kaynakta korunabilen açık liste sınırı tanımla.
