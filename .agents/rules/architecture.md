# Architecture & Structural Integrity Constitution

This rule governs the physical layout, file limits, module isolation, and UI event binding principles of **eYoklama v4.0** (see `PLAN.md` for full functional spec).

## 0. Autonomous Agent Execution Checklist
Before making ANY code changes:
1. **Check Line Count:** Run `wc -l` on the file to be edited. If already $\ge 280$ lines, extract helper sub-modules first.
2. **Check Layer Rank:** Ensure new imports strictly obey `app` (3) $\rightarrow$ `features` (2) $\rightarrow$ `data` (1) $\rightarrow$ `shared` (0).
3. **Respect Thin Operator Scope:** No Supabase, no Google Classroom, no Cloudflare backend, no Google Forms, no Apps Script, no custom PIN/password auth, no UI role separation, no unfinished-draft cards, and no in-app history edit drawers.
4. **No Inline HTML Events:** Use `addEventListener` or centralized `data-action` delegation in `src/app/shell.ts`.
5. **Run Verification:** Conclude every change with `npm run check:arch && npm run check:types && npm run test && npm run build`.

---

## 1. Physical Constraints (The 350-Line Limit)
- **Hard Limit:** No source file (`.ts`, `.js`, `.css`) in `src/` may exceed **350 lines**.
- **Proactive Decomposition (~280 lines):** Split modules *before* hitting 350 lines:
  - `data/google/`: `auth.ts`, `picker.ts`, `drive.ts`, `sheets-create.ts`, `sheets-io.ts`, `sheets-matrix.ts`, `sheets-diff.ts`
  - `features/classes/`: `classes-view.ts`, `take-attendance.ts`, `setup-wizard.ts`, `range-picker.ts`, `roster-update.ts`
  - `features/history/`: preserved export engine (`pdf-*.ts`, `export-*.ts`, `grouping.ts`, `group-export.ts`, `history-selection.ts`, `history-fab.ts`) wired into the `Çıktı Al` screen
  - `features/settings/`: `settings-view.ts`, `sharing-view.ts`
- **Enforcement:** Verified automatically by `scripts/check-architecture.mjs`.

---

## 2. 4-Tier Layer Isolation (Strict Unidirectional Flow)
```
[ Tier 3: app ]       -> Router, Shell, 3-Slice Store, Top-Bar, Bootstrap
      ↓
[ Tier 2: features ]  -> Auth, Attendance/Setup, Exports (Çıktı Al), Settings
      ↓
[ Tier 1: data ]      -> Google APIs (`drive.file`, Picker, Sheets, Drive Share), Storage, Models (`types.ts`)
      ↓
[ Tier 0: shared ]    -> Pure utilities (date, formatters, sanitization, pdf-loader, toast, attendance-filter)
```
- `src/shared/` must never import from `data/`, `features/`, or `app/`.
- `src/data/` may only import from `src/shared/`.
- `src/features/` may import from `data/` and `shared/`. Never import from `app/` or sibling features directly.
- `src/app/` coordinates all features, routing, and central bootstrap.
- **Circular Dependencies:** 0 tolerance across all modules.

---

## 3. Native DOM, Dark Mode & 3-Screen Contract
- **No Frameworks:** Pure Native DOM manipulation in TypeScript.
- **Zero Inline Handlers:** Never use `onclick="..."`, `onchange="..."`, or any `on*` attribute in `index.html` or HTML templates.
- **Theme:** Dark Mode only (no theme switcher bloat in v1).
- **Screens:** Single-button Google Sign-In (`loginView`) + 3 primary tabs (`Yoklamalar`, `Çıktı Al`, `Ayarlar`).
- **Google Sheets Contract:**
  - Tab 1: Formula-driven `Öğrenci Özeti` (`ÖğrenciNo | İsim | Güncel Grup | Toplam + | Toplam - | Toplam i`).
  - Attendance Tabs: 1 per group (`DeveloperMetadata` tagged), Col A hidden mandatory `ÖğrenciNo`, Col B frozen `İsimler`, Col C hidden `Durum` (`aktif`/`pasif`), Cols D+ timestamp/course headers with auto column expansion (`+50`) and strict `+`/`-`/`i` dropdown + colors.
  - Hidden `_eYoklamaMeta` tab for source mapping, sort preference, and course tags.
