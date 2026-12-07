# AGENTS.md — Constitution & Engineering Guidelines for AI Agents

> **Project:** eYoklama (v4.0 — Thin Operator & Reporting Architecture)  
> **Architecture:** Vibecoding-Safe Native DOM PWA + Google Drive (`drive.file`) & Protected Matrix Google Sheets  
> **Canonical Product Plan:** Read `PLAN.md` before any Phase 2 work.  
> **Status:** Strictly Enforced Constitution

---

## 0. Autonomous Execution Directive (The Agent Contract)

Whenever the user gives ANY task, feature request, or bug fix:
1. **Never wait for manual prompt priming:** The agent has full awareness of `PLAN.md`, `.agents/rules/architecture.md`, and `.agents/rules/state.md`.
2. **Implicit Execution Pipeline:** Every task must automatically run through:
   - **Step 1 (Scope & State Mapping):** Identify which domain slice (`session`, `notebooks`, `exports`) is affected according to `.agents/rules/state.md` and `src/data/models/types.ts`.
   - **Step 2 (Thin-Architecture Guard):** Do NOT reintroduce Supabase, SQL, Google Classroom, Cloudflare Worker/KV, Google Forms, Apps Script, custom PIN/password auth, UI role separation (`admin`/`teacher`), unfinished-draft resume cards, or in-app history editing.
   - **Step 3 (Line-Limit Pre-Check):** Check target file line counts (`src/`). If a file will reach $\ge 280$ lines, extract a cohesive sub-module before adding lines.
   - **Step 4 (Implementation):** Implement with Native DOM (zero frameworks, zero inline handlers, clean `data-action` event delegation, Dark Mode only).
   - **Step 5 (Automated Verification Gate):** Always run `npm run check:arch`, `npm run check:types`, `npm run test`, and `npm run build` before declaring completion.
3. **Preserve Integrity:** Never introduce `any`, never skip test assertions, and never bypass architectural gates.

---

## 1. Prime Directives (The Absolute Invariants)

### 1.1. The 350-Line Limit
- **Rule:** No source file (`.ts`, `.js`, `.css`) in `src/` may exceed **350 lines of code**.
- **Enforcement:** `npm run check:arch` checks line counts automatically.
- **Remediation:** Extract cohesive sub-modules (`*-actions.ts`, `*-view.ts`, `shared/` helpers) around ~280 lines. Never disable or bypass this rule.

### 1.2. Strict 4-Tier Layer Isolation (Unidirectional Dependency Flow)
Imports must flow strictly downwards:

```
[ Tier 3: app ]       -> Router, Shell, 3-Slice Store, Top-Bar, Bootstrap
      ↓
[ Tier 2: features ]  -> Auth (Google Sign-In), Attendance & Setup, Exports (PDF/CSV/Word/Clipboard), Settings
      ↓
[ Tier 1: data ]      -> Google APIs (GIS Auth, Picker, Sheets, Drive Share/Discovery), Storage, types.ts
      ↓
[ Tier 0: shared ]    -> Sanitization, Formatters, Date, Attendance Filter, PDF Loader, Toast
```

- `shared/` must NEVER import from `data/`, `features/`, or `app/`.
- `data/` may only import from `shared/`.
- `features/` may import from `data/` and `shared/`, NEVER from `app/` or sibling features directly.
- Circular dependencies are strictly prohibited (verified by `scripts/check-architecture.mjs`).

### 1.3. Native DOM & Zero Inline Event Handlers
- **No Frameworks:** Pure TypeScript manipulating the Native DOM. Do not add React, Vue, Svelte, etc.
- **Zero Inline Event Handlers:** Do NOT use `onclick="..."`, `onchange="..."`, or any `on*` attributes in `index.html` or generated HTML templates.
- **Event Delegation:** Use `addEventListener` and centralized `data-action` delegation in `src/app/shell.ts`.

### 1.4. UX & Mağara Adamı Sadeliği Kuralı (Zorunlu Tasarım İlkeleri)
- **Tek Ekran = Tek İş / Tek Karar:** Her ekran tek bir karar veya bilgi ister; iki farklı konuyu aynı ekrana sıkıştırma.
- **İlerleten Kartlarda Tik/Checkbox Yok:** Tıklayınca doğrudan sonraki adıma geçen kartlarda yuvarlak radio/checkbox veya `✓` tiki koyma; yalnızca ince `›` oku veya temiz kart yüzeyi kullan.
- **Seçilen Öğeyi Tekrar Seçtirme:** Önceki adımda seçilen sütun veya seçenek sonraki adımda listeden çıkarılır (ör. Ad için seçilen sütun Soyad ve Etiket adımlarında gösterilmez).
- **Boş ve Yönlendirici Başlangıç:** Çok adımlı seçim ekranları (ör. satır aralığı) otomatik tümünü seçmez; boş başlar, canlı adım yönlendirmesi (`1. Adım → 2. Adım → ✓`) ile ilerletir ve seçim tamamlanmadan `Devam Et` pasif kalır.
- **Sıfır Teknik Jargon:** Teknik Google Drive/Sheets terimleri (`Düzenleyen`, `Görüntüleyici`, `Paylaş`, `A1:Z200`, `matris`, `metadata`, `sync`) yerine gündelik Türkçe kullan (`Yoklama Alabilir`, `Sadece İzleyebilir`, `Hocayı Ekle`, `Satır X → Y`).
- **iOS Ayarlar Şıklığı:** Ana ekranlarda açık form/input yığını bulundurma; gruplanmış liste satırları (`›`), sade iOS toggle switch’ler, bol nefes alan boşluk, yumuşak köşeler (`12px–16px`) ve sade Dark Mode yüzeyler kullan.
- **Evrensel Floating Topbar & Tek Geri Kuralı:** Üst bar iki ayrık cam kapsülden oluşur: sol kapsül ana ekranda logo + `eYoklama`, herhangi bir alt ekranda `<` + aktif ekran/ders adını gösterir; sağ kapsül her zaman 3 ikonlu ana menüyü (`Yoklamalar`, `Çıktı Al`, `Ayarlar`) taşır. Tüm geri dönüşler tek kaynaklı olarak `src/app/top-bar.ts` üzerinden yönetilir; alt ekranların içine dağınık `← Geri` butonları eklenmez.

---

## 2. Locked-In Product & Architecture Decisions (Summary of `PLAN.md`)

1. **Zero Custom Backend · Zero Classroom · Zero Sensitive Scopes:**
   - Single **"Google ile Giriş Yap"** button.
   - OAuth Scopes: ONLY `openid email profile` + `https://www.googleapis.com/auth/drive.file` (+ Google Picker using `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_API_KEY`, `VITE_GOOGLE_APP_ID`).
   - Live domain: `https://eyoklama.surge.sh` (dev: `http://localhost:5173`).
   - Cross-device notebook recovery via Drive `files.list` matching `appProperties: { eyoklama: 'true' }`.
2. **Two-File Isolation Principle:**
   - **Source Sheet (Optional):** Institution's existing Google Sheet (or `.xlsx` auto-converted via Drive `files.copy` without modifying original). Read-only; never shared with teachers.
   - **eYoklama Sheet (`eYoklama — [Ad]`):** Clean, separate, protected Matrix Google Sheet created by eYoklama; only this file is shared with teachers (`Düzenleyen`) or read-only staff (`Görüntüleyici`).
   - Also supports creating a notebook from scratch (manual single entry or pasted list).
3. **Protected Matrix Google Sheet Schema:**
   - **Tab 1 (`Öğrenci Özeti`):** Read-only 6-column live summary (`ÖğrenciNo | İsim | Güncel Grup | Toplam + | Toplam - | Toplam i`) powered by native Sheets `COUNTIF` formulas across tabs.
   - **Attendance Tabs (1 Tab per Attendance Group / Yoklama):** Tagged with invisible `DeveloperMetadata` (`yoklamaId`).
     - **Col A (Hidden & Protected):** Mandatory unique `ÖğrenciNo`.
     - **Col B (Frozen):** `İsimler`.
     - **Col C (Hidden & Protected):** `Durum` (`aktif` / `pasif` — transferred/removed students stay in old tab as `pasif` in muted gray so history is never deleted, hidden from taking-attendance UI, start `aktif` in new tab with the same `ÖğrenciNo`, and reactivate in-place if they return).
     - **Cols D+ (Row 1 Header):** Session timestamp including year + optional course name (`22.11.2026 · 09:15 · Matematik`, teacher in cell note). Auto-expands columns (`+50` via `appendDimension`) before hitting the default 26-column limit and reapplies strict `+`/`-`/`i` dropdown + conditional formatting.
   - **Hidden Tab (`_eYoklamaMeta`):** Stores notebook metadata, source sheet ID, column mappings, sort preference, and course tags.
4. **Setup Wizard & Controlled Diff Update:**
   - Two explanatory entry cards: **`+ Yoklama Oluştur`** and **`+ Yoklama Bağla`** (opens filtered Google Picker in "Shared with me" with `eYoklama` query).
   - Setup supports visual range selection (**Start cell → End cell**, auto-including new bottom rows), mandatory `ÖğrenciNo`, optional legacy history column + symbol mapping (`+`/`-`/`i`), sort preference, and auto Drive sharing (`Düzenleyen` / `Görüntüleyici`).
   - **Manual Diff Update Only:** Never auto-mutates rosters silently. Validates errors (missing columns, empty/duplicate `ÖğrenciNo`, bulk loss), displays itemized checkboxes for individual/bulk approval, and exposes `Sütun Değiştir`, `Sütun Ekle`, and `Tek Seferlik Öğrenci Ekle`.
5. **Attendance Taking & Exports (3 Screens):**
   - Screens: **1. Yoklamalar** (multi-notebook switcher, starred `★` classes on top, substitute access to all groups), **2. Çıktı Al**, **3. Ayarlar** (adapts cleanly to `ownedByMe` / `canEdit` from Drive API).
   - **Tap Cycle:** Default **`-` (Absent)** → 1st tap **`+` (Present)** → 2nd/double tap **`i` (Excused)** → 3rd tap **`-`**. Includes **"Tümünü Var (+)" / "Tümünü Sıfırla (-)"**, quick search, editable date-time (default now), optional course/note, double-submit lock + 3-min duplicate guard, `401` token-refresh-and-save protection, and offline retry queue (no unfinished-draft persistence).
   - **Post-Save Mini Bar & `Çıktı Al` Tab:** Preserved `src/features/history/` export engine (Class PDF, Day PDF, Master Matrix PDF, Blank Backup PDF, Excel CSV, Word `.doc`, WhatsApp Clipboard). Past reports include `pasif` students who have records in the date range; Blank Backup PDF includes ONLY `aktif` students. Corrections happen in Google Sheets via **"Google Sheet'te Aç"**.

---

## 3. Verification Gate

Every task must pass before completion:
```bash
npm run check:arch && npm run check:types && npm run test && npm run build
```
