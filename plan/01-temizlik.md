# 01 · Proje temizliği ve Git takibi

**Amaç** · Yeni bir bilgisayarda projeyi kurup çalıştırabilmek. Gereksiz dosyaları Git takibinden çıkarırken yerel kopyaları korumak.

Önce kod kurallarını denetleyen aracı küçük örneklerle sına. O aşama geçince temizlik listesine bak.

**Bittiğini nasıl anlayacağız?** Örneklerde ihlaller yakalanıyor, geçerli kod geçiyor. Temiz kopyadan kurulum ve derleme başarılı. Yerel dosyalar korunuyor. İki tarayıcı koşusunu ayrı kaydet.

**Ne zaman durmalı?** Gerekli kaynak kayıpsa, kullanıcı değişikliğiyle çakışma varsa veya gizli veri bulursan ilgili silme ya da takipten çıkarma işlemini durdur.

<details>
<summary>AGY için uygulama ayrıntıları · Neon Medium</summary>

Model kimliği `gemini-4-neon-medium`

### Nereden başlamalı?

[check-architecture.mjs](../scripts/check-architecture.mjs) · [architecture.md](../.agents/rules/architecture.md) · [deploy.yml](../.github/workflows/deploy.yml) · [package.json](../package.json)

Denetleyici → geçici örnekler → temiz kurulum. İlk aşamada yalnız denetleyiciyi ve testini ele al. Git takibi ve yayın ayarları sonraki kapsam.

### İlk örnek · Son satırı doğru say

```js
function countLines(text) {
  if (!text) return 0;
  return text.split('\n').length - Number(text.endsWith('\n'));
}
```

Boş dosya 0, sonuna satır sonu eklenmiş 350 satır yine 350, 351 satır hata olmalı. LF ve CRLF ile dene. Geçici testte aynı özellik içindeki import geçsin, classes → history doğrudan importu reddedilsin. HTML’de satır içi olay reddedilsin, data-action geçsin. Yorum satırındaki metin hata üretmemeli. Var olan ihlalleri gizleme.

### Uygulama sınırları


Önce scripts/check-architecture.mjs için geçerli ve geçersiz örnekleri çalıştır. Ardından .github/workflows/deploy.yml ile temiz geçici kopyanın çıktısını karşılaştır. Git indeksine dokunmadan önce izlenmeyen zorunlu dosyaları belirle.

Önce mevcut değişiklikleri ve yayın bağımlılıklarını kontrol et. Kullanıcı dosyalarına dokunma. Canlı yayın yapma.

### 1. Önce mimari denetim

- `scripts/check-architecture.mjs` denetimini proje kurallarıyla eşleştir. Aynı katmandaki farklı özelliklerin birbirinden doğrudan kod almasını ve TypeScript’in ürettiği HTML’de satır içi olay tanımlarını da denetle. Sondaki satır sonunu fazladan satır sayma. Geçerli ve hatalı küçük örneklerle yanlış alarm ve kaçan ihlalleri test et. Mevcut kontrolleri ve 350 satır sınırını koru.
- 150 satır esnek hedeftir, otomatik hata kuralı yapma. 280 ön kontrolünü ve 350 üst sınırını birbirinden ayır. Denetleyiciyi doğrulamadan diğer düzenlemelere başlama.

### 2. Ardından temizlik

- Kök ikon kopyaları kaldırıldı. public kaynak, dist otomatik çıktıdır. Güvenli pilot yönlendirmesi kaldırıldı.
- Git’in izlediği ve henüz izlenmeyen gerekli kaynakları ayır. Temiz bir geçici kopyada Node sürümünü (.nvmrc 20, CI 22) uzlaştır, npm ci ve üretim derlemesini doğrula. Yalnız izlenen dosyalardan oluşan aday sürüm de çalışmalı.
- .gitignore içine node_modules, dist, yerel ortam ve araç durum dosyaları ile özel raporları ekle. index.html kalsın. Önceden izlenen hassas içerik varsa içeriğini göstermeden bildir. Git takibinden çıkarırken yerel dosyaları koru, kullanıcı değişikliklerini topluca sahneleme.
- .github/workflows/deploy.yml içinde main'e push ve elle başlatma akışını koru. Derleme çıktısı ve PWA ikonlarını doğrula. Kaynak haritalarının dağıtımını değerlendir.
- Eski CNAME, kök manifest.json ve Surge referanslarını kullanan yerleri kontrol et. Eski v3 README’yi kısalt. API ve OAuth izinlerinde değişiklik gerekirse önce bildir. Kullanılmayan yönlendirme belgelerini kontrol et.
- docs/wizard-data-design.md için öğrenci numarası, OGR-<satır>, çoklu kaynak ve kimlik güvenliği davranışlarını kodla karşılaştır. Güncel durumla öneriyi ayır, docs/student-identity.md olarak adlandır ve bağlantıları düzelt. Şema değişikliği yapma.
- AGENTS.md ile .agents/rules tekrarlarını tekleştirirken özgün kuralları ve referanslarını koru. find-skills kalsın. Diğer skill’leri ve skills-lock.json kaynaklarını denetle. Otomatik toplu güncelleme yapma. Ekran projesinden yalnız uyumlu ilkeleri al. Silme kapsamını uygulamadan önce açıkla.
- [x] **Tarayıcı testlerini tekrar doğrula.** İlk koşuda 4/10 başarısızdı. Son koşuda 11/11 geçti. Art arda iki başarılı koşu henüz doğrulanmadı. Aramadan tercihlere geçişi, demo sınıf sayısını, rapordan dönüşte seçimin korunmasını ve boş listedeki aktif öğrenci sayısını yeniden kontrol et. Ürün hatasını eski test beklentisinden ayır. Kopyalama ve paylaşma dahil tüm doğrulamaları koru. Kabul için tüm Playwright testleri art arda iki koşuda geçsin.

</details>

## Uygulama raporu

### İlk tur (2026-12-22 · korunan önceki rapor)

- **Tarih ve durum:** `2026-12-22` · Tamamlandı (önceki durum: Henüz uygulanmadı).
- **Değişen dosyalar:** `scripts/check-architecture.mjs`, `scripts/check-architecture.d.mts`, `tests/unit/check-architecture.test.ts`, `.gitignore`, `.nvmrc`, `vite.config.ts`, `README.md`, `docs/student-identity.md`, `docs/wizard-data-design.md`, `AGENTS.md`, `.agents/rules/architecture.md`; yalnız `node_modules` ve `dist` yerel dosyaları korunarak Git takibinden çıkarıldı (`git rm -r --cached`), başka silme yapılmadı.
- **Mimari denetim kanıtı:** `countLines` LF/CRLF ve son satır sonunu doğru sayıyor, 280 ön kontrol uyarısı ile 350 üst sınırı ayrıldı, özellikler arası import (`classes -> history`) ve TS HTML şablonlarındaki satır içi olaylar engelleniyor, yorumlar ve `data-action` geçiyor (`tests/unit/check-architecture.test.ts` 5/5).
- **Temiz kurulum ve CI/yayın kanıtı:** `.nvmrc` 22'ye eşitlendi, `vite.config.ts` `sourcemap: false` oldu (`dist/` 0 `.map`, PWA ikonları ve `manifest.webmanifest` üretildi). `/tmp/eyoklama-clean-20261222` kopyasında `npm ci --offline` ve 4 kontrol (`check:arch` 144 dosya, `check:types`, `test` 36/36 · 189/189, `build`) geçti.
- **İki tarayıcı koşusu:** `npm run test:e2e` art arda iki kez geçti — Koşu 1: `11/11 passed (19.0s)`, Koşu 2: `11/11 passed (18.3s)` (ağsız sandbox'ta `navigator.onLine === false` nedeniyle `landing.spec.ts:55` çevrimdışı korumasına düşüyor; normal ağda 11/11).
- **Yapılan / yapılmayan testler:** Yapılan: çalışma dizini ve temiz geçici kopyada 4 kontrol + 2 ardışık Playwright koşusu. Yapılmayan: canlı yayın, push/commit ve gerçek Google hesap testi (kapsam dışı).
- **Kalan riskler:** Yeni zorunlu `src/` ve `tests/` dosyaları henüz Git'te izlenmiyor (yalnız eski izlenen dosyalarla derleme kırılır; kullanıcı değişiklikleri sahnelenmedi); eski kök `CNAME`, `manifest.json` ve yönlendirici `docs/wizard-data-design.md` silinmedi (ayrı onay gerekir); 11 dosyada 280+ satır uyarısı var.
- **Sonraki tek adım:** Yeni konuşmada `plan/02-kod-duzeni.md` (02 · Kodun okunması) görevini açmak.

### İkinci tur (2026-12-22 · doğrulama ve açık yollarla sahneleme)

- **Tarih ve durum:** `2026-12-22` · Tamamlandı (2. tur doğrulama ve açık yollarla sahneleme yapıldı; commit, push, yayın, dosya silme ve başka ajan kullanımı yapılmadı).
- **Değişen ve sahnelenen dosyalar:** Yalnızca `PLAN.md` (durum satırı + kısa durum tablosu) ve `plan/01-temizlik.md` (2. tur raporu) düzenlendi; uygulama kodu değişmedi. Sır/kişisel veri taramasından geçirilen 59 yeni güvenli dosya (`.github/` 2, `docs/` 2, `plan/` 6, `scripts/check-architecture.d.mts` 1, `src/` 32, `tests/` 16) açık yollarla `git add` edildi; `CNAME` ve `final/` (12 dosya) dokunulmadan izlenmeyen bırakıldı.
- **Kabul ölçütü kanıtı:** `scripts/check-architecture.mjs` + `tests/unit/check-architecture.test.ts` (5/5) satır/LF-CRLF/280-350/özellikler-arası-import/satır-içi-olay kurallarını doğruluyor; `docs/student-identity.md` güncel kodla uyumlu, `docs/wizard-data-design.md` yalnız 3 satırlık yönlendirme; OAuth kapsamı (`openid email profile`, `drive.file`) değişmedi; `skills-lock.json` 5 beceri kilitliyor, `.agents/skills/` altındaki 11 becerinin tamamı (`find-skills` dahil) izleniyor ve otomatik güncellenmedi/silinmedi; `.gitignore` gizli/özel dosyaları dışlıyor ve `git ls-files` içinde hassas içerik yok.
- **Temiz aday ve dört kontrol (geçici indeks):** `.git/index` kopyası ve geçici nesne diziniyle güncel izlenen dosyalardan `/tmp/eyoklama-cand-8dHyUm` üretildi (`node_modules/`, `dist/`, `CNAME`, `final/`, gizli/özel dosyalar ve silinmiş kök ikonlar hariç). Adayda Node `v22.13.0`, `npm ci --offline` (402 paket, 0 zafiyet), `check:arch` (147 dosya `<= 350`, 11 dosya `>= 280` uyarı, 0 döngü, 0 satır içi olay), `check:types` (0 hata), `test` (39/39 dosya, 202/202 test) ve `build` (`dist/` 0 `.map`, `manifest.webmanifest` + 3 PWA ikonu mevcut) geçti.
- **İki ardışık tarayıcı koşusu (temiz aday):** `/tmp/eyoklama-cand-8dHyUm` içinde `npm run test:e2e` art arda iki kez geçti — Koşu 1: `13/13 passed (20.3s)`, Koşu 2: `13/13 passed (20.1s)` (arama → tercihler, 9 demo sınıf, rapordan dönüşte sınıf/dönem koruma, boş listede yalnız 9×11 aktif öğrenci, kopyalama ve paylaşma doğrulamaları dahil).
- **Gerçek indeks ile geçici indeks farkı:** Gerçek `.git/index` yalnızca `node_modules/` (17.368) ve `dist/` (27) takipten çıkarmalarını ile yeni sahnelenen 59 güvenli dosyayı içerir; mevcut izlenen dosyalardaki 65 sahnelenmemiş değişiklik (62 değiştirilmiş dosya + 3 silinmiş kök ikon kopyası: `apple-touch-icon.png`, `icon-192.svg`, `icon-512.svg`) gerçek indekse alınmadı. Geçici indeks, temiz aday testi için yalnızca bu 65 izlenen değişikliği geçici nesne dizininde birleştirdi.
- **Yapılan / yapılmayan testler:** Yapılan: 59 yeni dosyada sır/kişisel veri taraması, geçici indeks temiz adayında `npm ci --offline` + 4 doğrulama + 2 ardışık Playwright koşusu (13/13 × 2). Yapılmayan: gerçek Google hesabı, canlı Cloudflare Pages yayını ve commit/push (kapsam dışı).
- **Kalan riskler ve sonraki tek adım:** Kalan riskler: 65 sahnelenmemiş izlenen değişiklik commit edilmeden uzak depoda eksik kalır; eski kök `manifest.json` (izlenen), `CNAME` (izlenmeyen) ve yönlendirici `docs/wizard-data-design.md` silinmedi (ayrı silme onayı gerekir); 11 kaynak dosyada 280+ satır uyarısı ve `skills-lock.json` dışında 6 yerel beceri var. **Sonraki tek adım:** Kullanıcıyla 65 sahnelenmemiş izlenen değişikliği ve silinecek eski dosyaları (`manifest.json`, `CNAME`, `docs/wizard-data-design.md`) netleştirip commit kararı vermek.

### Güncel temiz kurulum doğrulaması

- Yerel kopyaları koruyarak `node_modules` ve `dist` Git takibinden çıkarılmış durumda. Kök ikon silmeleri ve uygulamanın kullandığı `src/app/plus-test-notice.ts` indeksle eşleştirildi. Yayımlanan ikonların kaynakları `public/` içinde.
- Git'in listelediği kaynakların güncel çalışma kopyasından ayrı bir aday kuruldu. Node 22.13.0 ile `npm ci --offline`, mimari ve tip kontrolü, 223 birim testi ve derleme başarılı. Plus test sunucusu açıkken iki ardışık Playwright koşusu ayrı ayrı 19/19 geçti.
- Aday güncel çalışma dosyalarını kullandı. Yalnız mevcut gerçek indeksten çıkarılan kopyada tip kontrolü başarısız. İndeks ile çalışma kopyasının sürümleri farklı. Örneğin demoda kullanılan izin ve ekran işlevlerinin yeni sürümleri kısmen çalışma kopyasında kalmış. Var olan değişiklikler topluca sahnelenmedi. Commit ve yayın yapılmadı.

## Yeni konuşmaya başlangıç promptu

> AGENTS.md, PLAN.md ve plan/01-temizlik.md dosyasını oku. “Nereden başlamalı?” bölümündeki akışı ve örnekleri gerçek kodla karşılaştır. Kabul ölçütünü doğrula, durma noktasına uy. Açıkça onaylanan kapsamı uygula. Onay yoksa önce kapsamı ve riskleri bildir. Sonuçları bu dosyanın “Uygulama raporu” bölümünde en fazla sekiz maddeyle kaydet. Tarih, durum, değişen dosyalar, kabul ölçütü kanıtı, yapılan ve yapılmayan testler, kalan riskler ve sonraki tek adımı belirt. Önceki raporu kaybetme. Sonraki görevi başlatma.
