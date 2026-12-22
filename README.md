# eYoklama

Google Drive ve Google Sheets üzerinde çalışan, sade Native DOM PWA yoklama ve raporlama aracı.

## Temel özellikler
- **Google ile giriş:** Yalnızca `openid email profile` ve `drive.file` kapsamı + Google Picker.
- **İki dosya ayrımı:** Kurumun kaynak listesi salt-okunur okunur; yoklamalar ayrı ve korumalı `eYoklama` matris defterinde tutulur.
- **Yoklama ve çıktılar:** 3 durumlu yoklama (`+` / `-` / `i`), izin kaydı, hızlı arama, PDF, Word (`.doc`), Excel (`.csv`) ve pano/WhatsApp taslağı.
- **Mimari:** Saf TypeScript + Native DOM, 4 katmanlı tek yönlü bağımlılık (`app → features → data → shared`) ve dosya başına 350 satır üst sınırı.

## Geliştirme ve doğrulama (Node 22)
```bash
npm ci
npm run dev
npm run check:arch && npm run check:types && npm run test && npm run build
npm run test:e2e
```

Plan ve kurallar için [PLAN.md](PLAN.md) ve [AGENTS.md](AGENTS.md) dosyalarına bakın.
